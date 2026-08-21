export type Certification = "CERTIFIED" | "VERIFIED" | "EXPERIMENTAL" | "DEPRECATED";
export type AccessStatus = "active" | "required" | "pending";

export interface ColumnMetadata {
  name: string;
  type: string;
  description: string;
  classification: "Public" | "Internal" | "Confidential" | "Restricted";
}

export interface Dataset {
  id: string;
  friendlyName: string;
  product: string;
  domain: string;
  catalog: string;
  schema: string;
  table: string;
  description: string;
  certification: Certification;
  classifications: string[];
  owner: string;
  steward: string;
  tags: string[];
  refresh: string;
  refreshedAt: string;
  quality: number;
  completeness: number;
  rowCount: string;
  access: AccessStatus;
  group?: string;
  entitlement?: string;
  environment: "PROD" | "STAGE" | "QA" | "DEV";
  columns: ColumnMetadata[];
  preview: Record<string, string | number>[];
}

export const datasets: Dataset[] = [
  {
    id: "customer-churn", friendlyName: "Customer Churn Features", product: "Customer 360", domain: "Customer",
    catalog: "enterprise_customer", schema: "gold", table: "customer_churn_features",
    description: "Customer-level behavioral and engagement features curated for churn analysis and retention modeling.",
    certification: "CERTIFIED", classifications: ["Internal"], owner: "Customer Analytics", steward: "Jane Williams",
    tags: ["churn", "retention", "customer", "machine learning"], refresh: "Daily by 6 AM", refreshedAt: "Today, 5:42 AM",
    quality: 98, completeness: 99.6, rowCount: "14.8M", access: "active", group: "GRP-CUSTOMER-ANALYTICS-READ",
    entitlement: "Customer Analytics Reader", environment: "PROD",
    columns: [
      {name:"customer_id",type:"STRING",description:"Persistent customer identifier",classification:"Internal"},
      {name:"churn_score",type:"DOUBLE",description:"Predicted churn probability",classification:"Internal"},
      {name:"segment",type:"STRING",description:"Current customer segment",classification:"Internal"},
      {name:"last_interaction_date",type:"DATE",description:"Most recent recorded interaction",classification:"Internal"},
      {name:"ssn_token",type:"STRING",description:"Tokenized identifier; original value is never exposed",classification:"Restricted"},
    ],
    preview: [
      {customer_id:"CUST-10001",churn_score:0.82,segment:"At Risk",last_interaction_date:"2026-08-14",ssn_token:"TOKEN-SSN-1001"},
      {customer_id:"CUST-10002",churn_score:0.17,segment:"Loyal",last_interaction_date:"2026-08-18",ssn_token:"TOKEN-SSN-1002"},
      {customer_id:"CUST-10003",churn_score:0.48,segment:"Growth",last_interaction_date:"2026-08-11",ssn_token:"TOKEN-SSN-1003"},
      {customer_id:"CUST-10004",churn_score:0.71,segment:"At Risk",last_interaction_date:"2026-08-08",ssn_token:"TOKEN-SSN-1004"},
      {customer_id:"CUST-10005",churn_score:0.09,segment:"Champion",last_interaction_date:"2026-08-19",ssn_token:"TOKEN-SSN-1005"},
    ]
  },
  {
    id: "payment-transactions", friendlyName: "Payment Transactions", product: "Financial Performance", domain: "Finance",
    catalog: "enterprise_finance", schema: "gold", table: "payment_transactions",
    description: "Reconciled payment activity with transaction status, method, settlement date, and financial controls.",
    certification: "CERTIFIED", classifications: ["Confidential", "PII"], owner: "Finance Analytics", steward: "Priya Nair",
    tags: ["payments", "reconciliation", "revenue", "finance"], refresh: "Hourly", refreshedAt: "Today, 9:18 AM",
    quality: 97, completeness: 99.1, rowCount: "82.4M", access: "required", entitlement: "Finance Transactions Reader",
    group: "GRP-DBX-FINANCE-TRANSACTIONS-READ", environment: "PROD",
    columns: [
      {name:"transaction_id",type:"STRING",description:"Payment transaction identifier",classification:"Internal"},
      {name:"customer_id",type:"STRING",description:"Customer identifier",classification:"Confidential"},
      {name:"transaction_amount",type:"DECIMAL",description:"Settlement amount in transaction currency",classification:"Confidential"},
      {name:"payment_method",type:"STRING",description:"Tokenized payment channel",classification:"Confidential"},
      {name:"bank_account_token",type:"STRING",description:"Irreversible account token",classification:"Restricted"},
    ],
    preview: [
      {transaction_id:"PAY-840021",customer_id:"CUST-10001",transaction_amount:184.72,payment_method:"Card",bank_account_token:"TOKEN-ACC-1001"},
      {transaction_id:"PAY-840022",customer_id:"CUST-10042",transaction_amount:62.15,payment_method:"ACH",bank_account_token:"TOKEN-ACC-1002"},
      {transaction_id:"PAY-840023",customer_id:"CUST-10113",transaction_amount:910.00,payment_method:"Wire",bank_account_token:"TOKEN-ACC-1003"},
      {transaction_id:"PAY-840024",customer_id:"CUST-10207",transaction_amount:38.94,payment_method:"Card",bank_account_token:"TOKEN-ACC-1004"},
      {transaction_id:"PAY-840025",customer_id:"CUST-10291",transaction_amount:246.31,payment_method:"ACH",bank_account_token:"TOKEN-ACC-1005"},
    ]
  },
  {
    id: "customer-master", friendlyName: "Customer Master", product: "Customer 360", domain: "Customer",
    catalog:"enterprise_customer",schema:"gold",table:"customer_master",description:"Authoritative mastered customer identities and lifecycle attributes.",
    certification:"CERTIFIED",classifications:["Confidential","PII"],owner:"Customer Data Office",steward:"Elena Garcia",tags:["customer","master data","identity"],
    refresh:"Daily by 4 AM",refreshedAt:"Today, 3:51 AM",quality:99,completeness:99.8,rowCount:"18.2M",access:"pending",entitlement:"Customer Master Reader",group:"GRP-DBX-CUSTOMER-MASTER-READ",environment:"PROD",
    columns:[{name:"customer_id",type:"STRING",description:"Master customer identifier",classification:"Internal"},{name:"full_name",type:"STRING",description:"Customer display name",classification:"Confidential"},{name:"email",type:"STRING",description:"Primary contact email",classification:"Restricted"}],
    preview:[{customer_id:"CUST-11001",full_name:"Demo Customer 1",email:"demo.user1@example.com"},{customer_id:"CUST-11002",full_name:"Demo Customer 2",email:"demo.user2@example.com"}]
  },
  {
    id:"member-eligibility",friendlyName:"Member Eligibility",product:"Claims Analytics",domain:"Healthcare",catalog:"enterprise_healthcare",schema:"gold",table:"member_eligibility",description:"Curated member coverage windows and benefit eligibility indicators.",certification:"VERIFIED",classifications:["Restricted","PHI"],owner:"Clinical Data Governance",steward:"Marcus Lee",tags:["members","eligibility","coverage"],refresh:"Daily by 7 AM",refreshedAt:"Today, 6:36 AM",quality:95,completeness:98.7,rowCount:"9.7M",access:"required",entitlement:"Healthcare Eligibility Reader",group:"GRP-DBX-HEALTHCARE-ELIGIBILITY-READ",environment:"PROD",columns:[{name:"member_token",type:"STRING",description:"Tokenized member identifier",classification:"Restricted"},{name:"coverage_status",type:"STRING",description:"Current eligibility status",classification:"Confidential"},{name:"effective_date",type:"DATE",description:"Coverage effective date",classification:"Confidential"}],preview:[{member_token:"TOKEN-MBR-1001",coverage_status:"Active",effective_date:"2026-01-01"},{member_token:"TOKEN-MBR-1002",coverage_status:"Active",effective_date:"2026-04-15"}]
  },
  {
    id:"revenue-summary",friendlyName:"Revenue Summary",product:"Financial Performance",domain:"Finance",catalog:"enterprise_finance",schema:"gold",table:"revenue_summary",description:"Certified monthly and quarterly revenue measures by business unit and geography.",certification:"CERTIFIED",classifications:["Internal"],owner:"Corporate Finance",steward:"Noah Patel",tags:["revenue","finance","forecast"],refresh:"Daily",refreshedAt:"Today, 6:04 AM",quality:99,completeness:100,rowCount:"1.2M",access:"active",entitlement:"Finance Performance Reader",group:"GRP-FINANCE-PERFORMANCE-READ",environment:"PROD",columns:[{name:"period",type:"DATE",description:"Reporting period",classification:"Internal"},{name:"business_unit",type:"STRING",description:"Operating business unit",classification:"Internal"},{name:"net_revenue",type:"DECIMAL",description:"Recognized net revenue",classification:"Confidential"}],preview:[{period:"2026-07-01",business_unit:"Consumer",net_revenue:18420000},{period:"2026-07-01",business_unit:"Commercial",net_revenue:9730000}]
  },
  {
    id:"claims-summary",friendlyName:"Claims Summary",product:"Claims Analytics",domain:"Healthcare",catalog:"enterprise_healthcare",schema:"analytics",table:"claims_summary",description:"Aggregated claims utilization metrics with privacy-safe dimensions.",certification:"EXPERIMENTAL",classifications:["Confidential"],owner:"Claims Analytics",steward:"Ava Robinson",tags:["claims","utilization","healthcare"],refresh:"Weekly",refreshedAt:"Aug 17, 2:00 AM",quality:88,completeness:95.2,rowCount:"4.3M",access:"required",entitlement:"Claims Analytics Reader",group:"GRP-DBX-HEALTHCARE-CLAIMS-READ",environment:"STAGE",columns:[{name:"service_month",type:"DATE",description:"Month of service",classification:"Internal"},{name:"claim_count",type:"INTEGER",description:"Aggregated claim volume",classification:"Internal"},{name:"allowed_amount",type:"DECIMAL",description:"Aggregated allowed amount",classification:"Confidential"}],preview:[{service_month:"2026-06-01",claim_count:18421,allowed_amount:4200510},{service_month:"2026-07-01",claim_count:19204,allowed_amount:4391720}]
  },
  {
    id:"legacy-customer",friendlyName:"Legacy Customer Profile",product:"Customer 360",domain:"Customer",catalog:"enterprise_customer",schema:"silver",table:"legacy_customer_profile",description:"Legacy consolidated customer attributes retained for transition workloads.",certification:"DEPRECATED",classifications:["Confidential"],owner:"Customer Data Office",steward:"Elena Garcia",tags:["legacy","customer"],refresh:"Weekly",refreshedAt:"Aug 13, 1:00 AM",quality:74,completeness:90.4,rowCount:"16.1M",access:"active",environment:"PROD",columns:[{name:"legacy_id",type:"STRING",description:"Legacy identifier",classification:"Internal"}],preview:[{legacy_id:"LEGACY-1001"}]
  }
];

export const products = [
  {name:"Customer 360",domain:"Customer",description:"A governed, unified view of customer identity, behavior, segments, and retention signals.",count:4,owner:"Customer Analytics",tone:"indigo"},
  {name:"Financial Performance",domain:"Finance",description:"Trusted revenue, payment, forecast, and financial reconciliation measures.",count:7,owner:"Corporate Finance",tone:"emerald"},
  {name:"Claims Analytics",domain:"Healthcare",description:"Privacy-aware eligibility, claims, and utilization datasets for healthcare analytics.",count:5,owner:"Clinical Data Governance",tone:"violet"},
];

export const domains = [
  ["Customer",12,"Customer Data Office"],["Finance",9,"Corporate Finance"],["Operations",8,"Operations Intelligence"],["Healthcare",6,"Clinical Governance"],
  ["Marketing",5,"Growth Analytics"],["Sales",7,"Revenue Operations"],["Human Resources",4,"People Analytics"],["Risk",6,"Enterprise Risk"]
] as const;

export const requests = [
  {id:"REQ0013012",dataset:"Patient Claims",for:"Alex Morgan",duration:"90 Days",status:"Provisioning Issue",submitted:"Aug 15, 2026"},
  {id:"REQ0012976",dataset:"Customer Master",for:"Alex Morgan",duration:"6 Months",status:"Awaiting Data Owner",submitted:"Aug 12, 2026"},
  {id:"REQ0012891",dataset:"Marketing Campaign Performance",for:"Alex Morgan",duration:"1 Year",status:"Fulfilled",submitted:"Aug 2, 2026"},
];
