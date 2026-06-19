terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Remote state in S3 (create this bucket manually first)
  backend "s3" {
    bucket         = "microshop-tf-state-459364747993"
    key            = "dev/terraform.tfstate"
    region         = "ap-south-1"
    encrypt        = true
    dynamodb_table = "microshop-terraform-lock"
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "MicroShop"
      Environment = var.environment
      ManagedBy   = "Terraform"
      Owner       = "Ashok"
    }
  }
}
