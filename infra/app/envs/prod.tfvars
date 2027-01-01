# prod.tfvars
environment  = "prod"
min_replicas = 0   # set to 1 to avoid cold starts (costs a little more)
max_replicas = 3
