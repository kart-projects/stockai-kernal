# Terraform state backend configuration
# Run `terraform init` with these settings to initialize remote state

terraform {
  backend "s3" {
    bucket         = "stockai-terraform-state"
    key            = "stockai-kernel/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "stockai-terraform-locks"
  }
}

# Note: Before using remote state, create the S3 bucket and DynamoDB table:
#
# aws s3api create-bucket --bucket stockai-terraform-state --region us-east-1
# aws s3api put-bucket-versioning --bucket stockai-terraform-state --versioning-configuration Status=Enabled
# aws dynamodb create-table \
#   --table-name stockai-terraform-locks \
#   --attribute-definitions AttributeName=LockID,AttributeType=S \
#   --key-schema AttributeName=LockID,KeyType=HASH \
#   --billing-mode PAY_PER_REQUEST
