mock_provider "aws" {}

run "private_https_site" {
  command = plan

  variables {
    name_prefix     = "devops-tcg-test"
    bucket_name     = "devops-tcg-test-site"
    aliases         = ["tcg.nghuy.link"]
    certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
  }

  assert {
    condition     = aws_s3_bucket_public_access_block.site.restrict_public_buckets
    error_message = "The site bucket must reject public access."
  }

  assert {
    condition     = aws_cloudfront_distribution.site.default_cache_behavior[0].viewer_protocol_policy == "redirect-to-https"
    error_message = "CloudFront must redirect HTTP to HTTPS."
  }

  assert {
    condition     = toset(aws_cloudfront_distribution.site.aliases) == toset(["tcg.nghuy.link"])
    error_message = "CloudFront must serve the requested alias."
  }

  assert {
    condition     = aws_s3_bucket.site.tags["Project"] == "DevOps TCG"
    error_message = "The TCG keeps its Project tag when none is given."
  }

  assert {
    condition     = length(aws_cloudfront_function.directory_index) == 0 && length(aws_cloudfront_function.redirect) == 0 && length(aws_cloudfront_distribution.site.default_cache_behavior[0].function_association) == 0
    error_message = "A single-page site needs no directory-index function."
  }
}

run "project_tag_override" {
  command = plan

  variables {
    name_prefix     = "devops-city-test"
    bucket_name     = "devops-city-test-site"
    aliases         = ["devops-city.nghuy.link"]
    certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
    project         = "DevOps City"
  }

  assert {
    condition     = aws_s3_bucket.site.tags["Project"] == "DevOps City"
    error_message = "The site bucket must carry the project it was given."
  }

  assert {
    condition     = aws_cloudfront_distribution.site.tags["Project"] == "DevOps City"
    error_message = "The distribution must carry the project it was given."
  }
}

run "directory_index" {
  command = plan

  variables {
    name_prefix     = "devops-city-test"
    bucket_name     = "devops-city-test-site"
    aliases         = ["devops-city.nghuy.link"]
    certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
    directory_index = true
  }

  assert {
    condition     = length(aws_cloudfront_function.directory_index) == 1 && aws_cloudfront_function.directory_index[0].runtime == "cloudfront-js-2.0"
    error_message = "directory_index must create one cloudfront-js-2.0 function."
  }

  assert {
    condition     = [for f in aws_cloudfront_distribution.site.default_cache_behavior[0].function_association : f.event_type] == ["viewer-request"]
    error_message = "The function must run on viewer requests."
  }
}

run "redirect_to" {
  command = plan

  variables {
    name_prefix     = "devops-tcg-test"
    bucket_name     = "devops-tcg-test-site"
    aliases         = ["tcg.nghuy.link"]
    certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
    redirect_to     = "https://devops-city.nghuy.link/"
  }

  assert {
    condition     = length(aws_cloudfront_function.redirect) == 1 && aws_cloudfront_function.redirect[0].name == "devops-tcg-test-redirect"
    error_message = "redirect_to must create one function named after the site."
  }

  assert {
    condition     = strcontains(aws_cloudfront_function.redirect[0].code, "var TARGET = \"https://devops-city.nghuy.link/\";")
    error_message = "The function must redirect to the given URL."
  }

  assert {
    condition     = length(aws_cloudfront_distribution.site.default_cache_behavior[0].function_association) == 1
    error_message = "The redirect must run on viewer requests."
  }
}

run "redirect_replaces_directory_index" {
  command = plan

  variables {
    name_prefix     = "devops-city-test"
    bucket_name     = "devops-city-test-site"
    aliases         = ["devops-city.nghuy.link"]
    certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
    directory_index = true
    redirect_to     = "https://example.nghuy.link/"
  }

  assert {
    condition     = length(aws_cloudfront_distribution.site.default_cache_behavior[0].function_association) == 1
    error_message = "A behaviour takes one viewer-request function."
  }
}

run "redirect_to_must_be_https" {
  command = plan

  variables {
    name_prefix     = "devops-tcg-test"
    bucket_name     = "devops-tcg-test-site"
    aliases         = ["tcg.nghuy.link"]
    certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
    redirect_to     = "http://devops-city.nghuy.link"
  }

  expect_failures = [var.redirect_to]
}
