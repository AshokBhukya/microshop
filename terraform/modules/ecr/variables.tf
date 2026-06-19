variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "service_names" {
  description = "List of microservice names"
  type        = list(string)
  default     = ["frontend", "product-service", "order-service"]
}
