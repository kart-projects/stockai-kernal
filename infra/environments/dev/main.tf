terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Uncomment to use remote state
  # backend "s3" {
  #   bucket         = "stockai-terraform-state"
  #   key            = "stockai-kernel/dev/terraform.tfstate"
  #   region         = "us-east-1"
  #   encrypt        = true
  #   dynamodb_table = "stockai-terraform-locks"
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "stockai"
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}

# Networking
module "networking" {
  source = "../../modules/networking"

  environment = var.environment
  vpc_cidr    = var.vpc_cidr
}

# API Gateway
module "api_gateway" {
  source = "../../modules/api-gateway"

  environment  = var.environment
  cors_origins = var.cors_origins
}

# Lambda API
module "lambda_api" {
  source = "../../modules/lambda-api"

  environment             = var.environment
  api_gateway_id          = module.api_gateway.api_id
  api_gateway_execution_arn = module.api_gateway.execution_arn
  private_subnet_ids      = module.networking.private_subnet_ids
  lambda_sg_id            = module.networking.lambda_security_group_id
  database_url            = var.database_url
}

# RDS PostgreSQL (optional for dev - can use local/external DB)
# module "rds" {
#   source = "../../modules/rds"
#
#   environment        = var.environment
#   vpc_id             = module.networking.vpc_id
#   private_subnet_ids = module.networking.private_subnet_ids
#   db_security_group_id = module.networking.db_security_group_id
# }

# Outputs
output "api_endpoint" {
  description = "API Gateway endpoint URL"
  value       = module.api_gateway.api_endpoint
}

output "lambda_function_name" {
  description = "Lambda function name for deployments"
  value       = module.lambda_api.function_name
}
