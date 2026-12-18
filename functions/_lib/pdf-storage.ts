const PDF_CHUNK_BYTES = 512 * 1024; // 512 KB keeps each row well under D1's 2 MB BLOB limit
const WRITE_BATCH_SIZE = 4;

type StoredBlobValue = number[] | ArrayBuffer | Uint8Array;

function toUint8Array(raw: StoredBlobValue): Uint8Array {
  if (Array.isArray(raw)) {
    return new Uint8Array(raw);
  }
  if (raw instanceof Uint8Array) {
    return raw;
  }
  return new Uint8Array(raw);
}

/**
 * Splits a PDF buffer into 512 KB chunks and persists them in D1.
 */
export async function savePdfToD1(
  db: D1Database,
  articleId: string,
  bytes: Uint8Array
): Promise<void> {
  const statements: D1PreparedStatement[] = [];
  let chunkIndex = 0;

  for (let offset = 0; offset < bytes.byteLength; offset += PDF_CHUNK_BYTES) {
    const chunk = bytes.slice(offset, offset + PDF_CHUNK_BYTES);
    statements.push(
      db
        .prepare("INSERT INTO article_pdf_chunks (article_id, chunk_index, data) VALUES (?, ?, ?)")
        .bind(articleId, chunkIndex, chunk)
    );
    chunkIndex += 1;
  }

  for (let i = 0; i < statements.length; i += WRITE_BATCH_SIZE) {
    await db.batch(statements.slice(i, i + WRITE_BATCH_SIZE));
  }
}

/**
 * Opens a ReadableStream that fetches a PDF's D1 chunks sequentially to keep memory usage bounded.
 */
export async function openPdfStreamFromD1(
  db: D1Database,
  articleId: string
): Promise<ReadableStream<Uint8Array> | null> {
  const { results } = await db
    .prepare(
      "SELECT chunk_index FROM article_pdf_chunks WHERE article_id = ? ORDER BY chunk_index ASC"
    )
    .bind(articleId)
    .all<{ chunk_index: number }>();

  if (!results.length) {
    return null;
  }

  const chunkIndices = results.map((row) => row.chunk_index);
  let cursor = 0;

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const chunkIndex = chunkIndices[cursor];
      if (chunkIndex === undefined) {
        controller.close();
        return;
      }
      cursor += 1;

      const row = await db
        .prepare("SELECT data FROM article_pdf_chunks WHERE article_id = ? AND chunk_index = ?")
        .bind(articleId, chunkIndex)
        .first<{ data: StoredBlobValue }>();

      if (!row) {
        controller.error(new Error("Missing PDF chunk in database."));
        return;
      }

      controller.enqueue(toUint8Array(row.data));
    },
  });
}

/**
 * Deletes all stored PDF chunks for an article.
 */
export async function deletePdfFromD1(db: D1Database, articleId: string): Promise<void> {
  await db.prepare("DELETE FROM article_pdf_chunks WHERE article_id = ?").bind(articleId).run();
}
