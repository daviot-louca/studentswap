// Le jeton de session est renvoyé dans le cookie HttpOnly swapply_token
export const getAuthToken = (response) =>
  response.headers["set-cookie"]
    ?.find((cookie) => cookie.startsWith("swapply_token="))
    ?.split(";")[0]
    .split("=")[1];
