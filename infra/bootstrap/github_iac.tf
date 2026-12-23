# mypreflight/github-iac manages the GitHub organization and deploys nothing to this account, so it
# isn't in var.repositories: its roles reach its own state file and nothing else.
locals {
  github_iac_subject    = "repo:${var.github_organization}@${var.github_organization_id}/github-iac@${var.github_iac_repository_id}"
  github_iac_state_arn  = "${aws_s3_bucket.state.arn}/github-iac/terraform.tfstate"
  github_iac_state_lock = "${local.github_iac_state_arn}.tflock"

  # Pull requests plan and the nightly drift run on main reads; only an apply writes.
  github_iac_roles = {
    "github-iac-state-read" = {
      subjects = ["${local.github_iac_subject}:pull_request", "${local.github_iac_subject}:ref:refs/heads/main"]
      statements = [
        { Sid = "ReadState", Effect = "Allow", Action = ["s3:GetObject"], Resource = [local.github_iac_state_arn] },
      ]
    }
    "github-iac-state-write" = {
      subjects = ["${local.github_iac_subject}:environment:github-org"]
      statements = [
        { Sid = "WriteState", Effect = "Allow", Action = ["s3:GetObject", "s3:PutObject"], Resource = [local.github_iac_state_arn] },
        { Sid = "LockState", Effect = "Allow", Action = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"], Resource = [local.github_iac_state_lock] },
      ]
    }
  }
}

resource "aws_iam_role" "github_iac" {
  for_each = local.github_iac_roles

  name = each.key
  path = local.iam_path

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Federated = aws_iam_openid_connect_provider.github.arn }
      Action    = "sts:AssumeRoleWithWebIdentity"
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          "token.actions.githubusercontent.com:sub" = each.value.subjects
        }
      }
    }]
  })
}

# Listing covers the whole bucket, names only: S3 answers a missing state with 403 instead of 404 to a
# role that can't list, and the first run starts without a state.
resource "aws_iam_role_policy" "github_iac_state" {
  for_each = local.github_iac_roles

  name = "own-state"
  role = aws_iam_role.github_iac[each.key].id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat(
      [{ Sid = "ListStateBucket", Effect = "Allow", Action = ["s3:ListBucket"], Resource = [aws_s3_bucket.state.arn] }],
      each.value.statements,
    )
  })
}
