variable "aws_region" {
  description = "AWS region (us-east-1 has full Free Tier support)"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Resource naming prefix"
  type        = string
  default     = "fleetops"
}

variable "instance_type" {
  description = "AWS Free Tier eligible EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "public_key_path" {
  description = "Path to SSH public key"
  type        = string
  default     = "~/.ssh/fleetops-aws.pub"
}

variable "allowed_ssh_cidr" {
  description = "CIDR allowed to SSH into EC2"
  type        = string
  default     = "0.0.0.0/0"
}

variable "db_username" {
  type    = string
  default = "fleetops"
}

variable "db_password" {
  type      = string
  sensitive = true
}