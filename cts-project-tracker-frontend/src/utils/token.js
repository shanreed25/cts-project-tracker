/*
  the token has three parts separated by dots: 
  header.payload.signature
    payload is base64url-encoded JSON and not encrypted, so the browser can read it 
    jsonwebtoken adds an "exp" field: the expiry time is SECONDS since 1970
*/
export function isTokenExpired(token) {
  // no token
  if (!token) return true;

  try {
    // get the payload part
    const payloadPart = token.split(".")[1];

    // base64url uses - and _ instead of + and /, so convert it
    // to normal base64 before atob() can decode it
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");

    // atob decodes base64 to a string, JSON.parse turns it into an object
    const payload = JSON.parse(atob(base64));

    // Date.now() is in MILLISECONDS, payload.exp is in SECONDS, so multiply by 1000
    return payload.exp * 1000 < Date.now();
  } catch {
    // a token that can't be read is treated as expired
    return true;
  }
}
