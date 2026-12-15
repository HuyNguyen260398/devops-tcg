# The same state bucket and lock table as the TCG, under a key of its own, so
# an apply here can never touch the TCG's resources.
terraform {
  backend "s3" {
    key     = "city-prod/terraform.tfstate"
    encrypt = true
  }
}
