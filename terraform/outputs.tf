output "ec2_public_ip" {
  value = aws_instance.k3s_server.public_ip
}

output "rds_endpoint" {
  value = aws_db_instance.postgres.address
}

output "s3_bucket_name" {
  value = aws_s3_bucket.media.bucket
}

output "ssh_command" {
  value = "ssh -i ~/.ssh/fleetops-aws ubuntu@${aws_instance.k3s_server.public_ip}"
}