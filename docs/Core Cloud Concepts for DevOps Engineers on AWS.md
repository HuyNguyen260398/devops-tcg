# Core Cloud Concepts for DevOps Engineers on AWS

Oct 31, 2026 · @Huy Nguyen

These are the core concepts a DevOps engineer needs when working on AWS, grouped by theme. Each one has a short meaning and the AWS services it maps to.

## 1. Reliability and resilience

- **High availability (HA)**: the system stays up with minimal downtime, usually measured as uptime % ("four nines" = 99.99%). *AWS:* Multi-AZ RDS, ALB across multiple AZs, Auto Scaling groups spread over AZs.
- **Fault tolerance**: the system keeps working correctly even when a component fails, with no visible impact. This is stronger than HA, which may allow a short failover blip. *AWS:* S3 (data replicated across AZs), DynamoDB, Aurora storage (6 copies across 3 AZs).
- **Redundancy**: duplicate components so there is no single point of failure (SPOF). Ask: "If this one thing dies, what breaks?"
- **Disaster recovery (DR)**: recovering from a large failure, such as a region outage or data corruption. Four strategies, cheapest to fastest: Backup & Restore → Pilot Light → Warm Standby → Multi-site Active/Active.
- **RTO / RPO**: *Recovery Time Objective* is how long you can be down. *Recovery Point Objective* is how much data you can lose. These two numbers drive every DR decision.
- **Graceful degradation**: when part of the system fails, the rest keeps serving a reduced experience instead of crashing. Example: show cached data when the recommendations service is down.
- **Self-healing**: the system detects failures and replaces components automatically. *AWS:* ASG health checks replacing unhealthy EC2s, ECS restarting failed tasks.
- **Blast radius**: limiting how much breaks when something goes wrong. *AWS:* separate accounts, cells, AZ isolation.

## 2. Scaling and performance

- **Scalability**: the system's ability to handle growing load by adding resources.
- **Vertical vs horizontal scaling**: *scale up* means a bigger instance; *scale out* means more instances. Cloud-native design prefers scaling out.
- **Elasticity**: scaling automatically up and down with demand, so you pay only for what you use. *AWS:* Auto Scaling (target tracking, step, scheduled, predictive), Lambda concurrency.
- **Load balancing**: distributing traffic across healthy targets. *AWS:* ALB (L7), NLB (L4), GWLB.
- **Caching**: serving repeated reads from fast storage. *AWS:* CloudFront (edge), ElastiCache (Redis/Valkey), DAX.
- **Loose coupling / decoupling**: components communicate through queues or events, so one slow or failed part doesn't take down another. *AWS:* SQS, SNS, EventBridge, Kinesis.
- **Backpressure and throttling**: protecting a system from being overwhelmed. *AWS:* API Gateway throttling, SQS buffering, Lambda reserved concurrency.

## 3. Application design

- **Stateless vs stateful**: a stateless service keeps no session data locally, so any instance can serve any request, which makes scaling and replacement trivial. State moves to external stores (DynamoDB, ElastiCache, S3, RDS). This is one of the most important ideas for scaling out.
- **Idempotency**: running an operation twice gives the same result as running it once. Critical with retries and at-least-once delivery from SQS, Lambda or EventBridge.
- **Retries with exponential backoff and jitter**: the standard way to handle transient failures without hammering a struggling service.
- **Circuit breaker**: stop calling a failing dependency for a while instead of piling up timeouts.
- **Microservices vs monolith**: trade-offs in deployability, team autonomy and operational complexity.
- **Event-driven architecture**: services react to events instead of calling each other directly.
- **12-Factor App**: a classic checklist covering config in the environment, stateless processes, disposability and dev/prod parity.

## 4. Compute models

- **Serverless**: you don't manage servers; the platform scales automatically, including to zero, and you pay per use. *AWS:* Lambda, Fargate, DynamoDB, S3, API Gateway, Step Functions, Aurora Serverless. Know its limits too: cold starts, execution time limits, vendor lock-in.
- **Containers and orchestration**: *AWS:* ECS, EKS, Fargate, ECR.
- **Immutable infrastructure**: never patch servers in place. Build a new image or container and replace the old one, which avoids configuration drift. *AWS/tools:* AMIs via EC2 Image Builder or Packer, container images.
- **Pets vs cattle**: servers should be replaceable (cattle), not hand-nursed (pets).

## 5. Deployment and release

- **Zero-downtime deployment**: users notice nothing during a release.
- **Graceful shutdown / connection draining**: an instance finishes in-flight requests before stopping. *AWS:* ALB deregistration delay, ECS `stopTimeout`, handling SIGTERM in your app.
- **Deployment strategies**:
  - *Rolling*: replace instances in batches.
  - *Blue/Green*: run two environments and switch traffic over, with instant rollback.
  - *Canary*: send a small % of traffic to the new version first.
  - *Linear*: shift traffic in equal steps over time.
  - *AWS:* CodeDeploy, ECS deployment controller, Lambda aliases with weighted routing.
- **Feature flags**: decouple deploy from release. *AWS:* AppConfig.
- **Rollback strategy**: always know how you'll undo a change, and automate it on alarm when possible.
- **CI/CD**: automated build, test and deploy pipelines. *AWS/tools:* CodePipeline, GitHub Actions with OIDC to AWS.
- **GitOps**: Git is the source of truth, and a controller reconciles the cluster to match it (Argo CD, Flux on EKS).

## 6. Infrastructure and operations

- **Infrastructure as Code (IaC)**: Terraform, CloudFormation, CDK. Related ideas: drift detection, declarative vs imperative.
- **Observability**: three pillars, metrics, logs and traces. *AWS:* CloudWatch, X-Ray, OpenTelemetry (ADOT), Managed Prometheus and Grafana.
- **SLI / SLO / SLA and error budgets**: how you define and measure "reliable enough".
- **Monitoring vs alerting**: alert on symptoms users feel, not on every metric.
- **Incident management and blameless postmortems**.
- **Chaos engineering**: deliberately inject failures to prove resilience. *AWS:* Fault Injection Service (FIS).

## 7. Security

- **Shared responsibility model**: AWS secures the cloud; you secure what's in the cloud.
- **Least privilege**: IAM policies grant only what's needed.
- **Defense in depth**: multiple security layers, such as SCPs → IAM → security groups/NACLs → WAF → encryption.
- **Encryption at rest and in transit**: KMS, ACM/TLS.
- **Secrets management**: Secrets Manager or SSM Parameter Store, never hard-coded.
- **Zero trust**: verify every request; never trust the network by default.
- **Multi-account strategy and guardrails**: Organizations, SCPs, Control Tower.

## 8. Networking

- **Regions, Availability Zones and edge locations**: the foundation of every HA design.
- **VPC design**: public vs private subnets, NAT gateways, route tables, VPC endpoints, Transit Gateway.
- **DNS-based failover and routing**: Route 53 routing policies (failover, latency, weighted, geolocation).

## 9. Cost

- **Cost optimization / FinOps**: right-sizing, Savings Plans and Reserved Instances, Spot instances, lifecycle policies, tagging for cost allocation.
- **Pay-as-you-go trade-offs**: HA and DR multiply cost, so match them to real RTO/RPO needs.

## Tie it together

The **AWS Well-Architected Framework** organizes almost every concept above into six pillars: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization and Sustainability. It is the lens AWS uses in architecture reviews and certifications.
