// The buildings of DevOps City that cover a service, by the service's id.
export const RELATED: Readonly<Record<string, readonly string[]>> = {
  "aws/lambda": ["aws-lambda", "lambda-throttle"],
  "aws/iam": ["aws-iam-role", "aws-iam-policy"],
  "aws/elb": ["aws-alb", "aws-nlb"],
  "aws/vpc": [
    "aws-vpc",
    "aws-subnet",
    "aws-cidr",
    "aws-route-table",
    "aws-nat-gateway",
    "aws-internet-gateway",
    "aws-transit-gateway",
    "aws-security-group",
    "aws-network-acl",
    "aws-vpc-endpoint",
  ],
  "aws/route-53": ["route-53-routing-failover"],
  "aws/well-architected-tool": ["well-architected-framework"],
};
