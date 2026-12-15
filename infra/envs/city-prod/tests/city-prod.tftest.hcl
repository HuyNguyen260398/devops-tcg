mock_provider "aws" {}

mock_provider "aws" {
  alias = "us_east_1"

  mock_resource "aws_acm_certificate" {
    defaults = {
      arn = "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
      domain_validation_options = [
        {
          domain_name           = "devops-city.nghuy.link"
          resource_record_name  = "_test.devops-city.nghuy.link."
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

run "city_on_its_own_domain" {
  command = plan

  assert {
    condition     = aws_route53_record.site_a.name == "devops-city.nghuy.link" && aws_route53_record.site_aaaa.name == "devops-city.nghuy.link"
    error_message = "The A and AAAA aliases must be for devops-city.nghuy.link."
  }

  assert {
    condition     = output.site_url == "https://devops-city.nghuy.link"
    error_message = "site_url must be the city's HTTPS address."
  }

  assert {
    condition     = var.name_prefix == "devops-city-prod"
    error_message = "City resources must be named apart from the TCG's."
  }
}
