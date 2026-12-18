/** What every dashboard action returns. The client shows `message` as a toast and maps `fieldErrors` onto the form. */
export type ActionResult<T = undefined> = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  data?: T;
};
