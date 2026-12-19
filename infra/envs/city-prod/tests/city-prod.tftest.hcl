mock_provider "aws" {}

mock_provider "aws" {
  alias = "us_east_1"

  mock_resource "aws_acm_certificate" {
    defaults = {
      arn = "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
      domain_validation_options = [
        {
          domain_name           = "city.nghuy.link"
          resource_record_name  = "_test.city.nghuy.link."
          resource_record_type  = "CNAME"
          resource_record_value = "_test.acm-validations.aws."
        },
      ]
    }
  }
}

override_data {
  target = module.domain.data.aws_route53_zone.public
  values = { zone_id = "Z0123456789TEST" }
}

variables {
  region           = "ap-southeast-1"
  site_bucket_name = "devops-city-prod-site-123456789012"
}

run "city_on_city_nghuy_link" {
  command = plan

  assert {
    condition     = aws_route53_record.site_a.name == "city.nghuy.link" && aws_route53_record.site_aaaa.name == "city.nghuy.link"
    error_message = "The A and AAAA aliases must be for city.nghuy.link."
  }

  assert {
    condition     = output.site_url == "https://city.nghuy.link"
    error_message = "site_url must be the city's HTTPS address."
  }

  assert {
    condition     = var.site_domain == "city.nghuy.link"
    error_message = "site_domain, which names the certificate, must default to city.nghuy.link."
  }

  assert {
    condition     = var.name_prefix == "devops-city-prod"
    error_message = "City resources must be named apart from the TCG's."
  }
}
