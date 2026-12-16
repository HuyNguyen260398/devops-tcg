// CloudFront viewer-request function (cloudfront-js-2.0). The S3 origin has
// no notion of a folder's index page, so a request for /b/dns/ (or /b/dns)
// is rewritten to the object the static export wrote: /b/dns/index.html.
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.endsWith("/")) {
    request.uri = uri + "index.html";
  } else if (uri.split("/").pop().indexOf(".") === -1) {
    request.uri = uri + "/index.html";
  }

  return request;
}
