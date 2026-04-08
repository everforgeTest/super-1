function assertEqual(a, b, msg) {
  if (a !== b) throw new Error(`Assertion failed: ${msg} (${a} !== ${b})`);
}
function assertSuccessResponse(obj, msg) {
  if (!obj || !obj.success) throw new Error(`Assertion failed: ${msg}`);
}
function assertErrorResponse(obj, msg) {
  if (!obj || !obj.error) throw new Error(`Assertion failed: ${msg}`);
}
module.exports = { assertEqual, assertSuccessResponse, assertErrorResponse };
