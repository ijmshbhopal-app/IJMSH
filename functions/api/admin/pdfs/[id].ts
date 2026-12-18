import { errorResponse, type Env } from "../../../_lib/helpers";

export const onRequest: PagesFunction<Env> = async () => {
  return errorResponse("GONE", "Use /api/admin/articles/[id] instead.", 410);
};
