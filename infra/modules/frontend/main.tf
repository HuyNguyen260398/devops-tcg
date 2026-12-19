locals {
  origin_id = "${var.name_prefix}-s3-origin"
  common_tags = {
    ManagedBy = "Terraform"
    Project   = var.project
  }
}

resource "aws_s3_bucket" "site" {
  # checkov:skip=CKV_AWS_18:A dedicated S3 access-log bucket is outside this single-site architecture.
  # checkov:skip=CKV_AWS_144:Cross-region replication is outside the approved single-region static-site scope.
  # checkov:skip=CKV_AWS_145:The approved design explicitly uses S3-managed AES256 encryption.
  # checkov:skip=CKV2_AWS_61:Automatic object expiration would weaken the required versioned deployment history.
  # checkov:skip=CKV2_AWS_62:The read-only site has no backend consumer for S3 event notifications.
  bucket = var.bucket_name

  tags = merge(local.common_tags, {
    Name = var.bucket_name
  })
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket = aws_s3_bucket.site.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "site" {
  bucket = aws_s3_bucket.site.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "${var.name_prefix}-oac"
  description                       = "OAC for the ${var.name_prefix} private static origin"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_cache_policy" "site" {
  name        = "${var.name_prefix}-optimized-cache"
  comment     = "Optimized static asset cache for ${var.name_prefix}"
  default_ttl = 86400
  min_ttl     = 0
  max_ttl     = 31536000

  parameters_in_cache_key_and_forwarded_to_origin {
    enable_accept_encoding_brotli = true
    enable_accept_encoding_gzip   = true

    cookies_config {
      cookie_behavior = "none"
    }

    headers_config {
      header_behavior = "none"
    }

    query_strings_config {
      query_string_behavior = "none"
    }
  }
}

resource "aws_cloudfront_response_headers_policy" "site" {
  name    = "${var.name_prefix}-security-headers"
  comment = "Browser security headers for ${var.name_prefix}"

  security_headers_config {
    # script-src needs 'unsafe-inline': the Next.js static export ships its RSC
    # payload in inline <script> blocks, and a static site has no server to mint
    # a nonce. Blocking them leaves the deck stuck on its placeholder. Keep this
    # string in sync with frontend/serve.json, which the e2e suite asserts.
    content_security_policy {
      content_security_policy = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests"
      override                = true
    }

    content_type_options {
      override = true
    }

    frame_options {
      frame_option = "DENY"
      override     = true
    }

    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }

    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
  }
}

resource "aws_cloudfront_distribution" "site" {
  # checkov:skip=CKV_AWS_68:A WAF is outside the approved scope for this read-only static learning site.
  # checkov:skip=CKV_AWS_86:A dedicated CloudFront access-log bucket is outside this single-site architecture.
  # checkov:skip=CKV_AWS_310:The approved architecture requires exactly one private S3 origin.
  # checkov:skip=CKV_AWS_374:The public study site is intentionally available without geographic restrictions.
  # checkov:skip=CKV2_AWS_47:This static site intentionally has no WAF or Log4j-exposed application runtime.
  enabled             = true
  is_ipv6_enabled     = true
  comment             = "${var.name_prefix} static site"
  default_root_object = "index.html"
  aliases             = var.aliases
  http_version        = "http2and3"
  price_class         = "PriceClass_100"

  origin {
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_id                = local.origin_id
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    target_origin_id           = local.origin_id
    viewer_protocol_policy     = "redirect-to-https"
    compress                   = true
    cache_policy_id            = aws_cloudfront_cache_policy.site.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.site.id

    # A behaviour takes one viewer-request function, so a retired site's
    # redirect replaces the directory index rather than joining it.
    dynamic "function_association" {
      for_each = var.redirect_to != "" ? aws_cloudfront_function.redirect : aws_cloudfront_function.directory_index
      content {
        event_type   = "viewer-request"
        function_arn = function_association.value.arn
      }
    }
  }

  custom_error_response {
    error_code            = 403
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 10
  }

  custom_error_response {
    error_code            = 404
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 10
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = var.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  tags = merge(local.common_tags, {
    Name = "${var.name_prefix}-distribution"
  })
}

data "aws_iam_policy_document" "site" {
  statement {
    sid     = "AllowCloudFrontServicePrincipalReadOnly"
    effect  = "Allow"
    actions = ["s3:GetObject"]
    resources = [
      "${aws_s3_bucket.site.arn}/*",
    ]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.site.json

  depends_on = [aws_s3_bucket_public_access_block.site]
}

# A static export with a page per folder (DevOps City's /b/<id>/) needs the
# folder's index.html served for the folder's URL; the S3 REST origin behind
# OAC has no index documents of its own. The TCG is one page and opts out.
resource "aws_cloudfront_function" "directory_index" {
  count = var.directory_index ? 1 : 0

  name    = "${var.name_prefix}-directory-index"
  runtime = "cloudfront-js-2.0"
  comment = "Serve index.html for folder URLs"
  publish = true
  code    = file("${path.module}/directory-index.js")

  # Removing this function also detaches it from the distribution, and
  # CloudFront refuses to delete a function still in use (FunctionInUse, as
  # the TCG's redirect hit on 2026-12-19). create_before_destroy makes
  # Terraform update the distribution first and delete the function after.
  lifecycle {
    create_before_destroy = true
  }
}

# A retired site: everything goes to its successor, and an installed copy is
# told to unregister (see redirect.js.tftpl).
resource "aws_cloudfront_function" "redirect" {
  count = var.redirect_to != "" ? 1 : 0

  name    = "${var.name_prefix}-redirect"
  runtime = "cloudfront-js-2.0"
  comment = "Retire the site: redirect to its successor"
  publish = true
  code    = templatefile("${path.module}/redirect.js.tftpl", { target = var.redirect_to })

  # Removing this function also detaches it from the distribution, and
  # CloudFront refuses to delete a function still in use (FunctionInUse, as
  # the TCG's redirect hit on 2026-12-19). create_before_destroy makes
  # Terraform update the distribution first and delete the function after.
  lifecycle {
    create_before_destroy = true
  }
}
