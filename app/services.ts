import { z } from "zod";
import { datasets, type ColumnMetadata, type Dataset } from "./data";

export type User = { id:string; name:string; email:string; department:string; title:string; managerId?:string; managerName?:string; groups:string[] };
export type Group = { id:string; name:string };
export type AccessEvaluation = { hasAccess:boolean; effectivePrivileges:string[]; accessSource:"DIRECT"|"GROUP"|"INHERITED"|"OWNER"|"POLICY"|"NONE"; groups?:string[]; restrictions?:{type:"ROW"|"COLUMN";description:string}[] };
export type AccessDuration = "30_DAYS"|"90_DAYS"|"6_MONTHS"|"1_YEAR"|"PERMANENT";
export type AccessEntitlement = { id:string;name:string;datasetId:string;requiredPrivileges:string[];groupId:string;approvalPolicyId:string;serviceNowCatalogItem?:string;allowedDurations:AccessDuration[];defaultDuration:AccessDuration };

export interface IdentityService {
  getCurrentUser(): Promise<User>;
  getUser(userId:string): Promise<User>;
  searchUsers(query:string): Promise<User[]>;
  getUserGroups(userId:string): Promise<Group[]>;
}
export interface DatabricksMetadataService {
  searchAssets(query:string): Promise<Dataset[]>;
  getDataset(id:string): Promise<Dataset>;
  getColumns(id:string): Promise<ColumnMetadata[]>;
  getLineage(id:string): Promise<{upstream:string[];downstream:string[]}>;
}
export interface AccessService { evaluateAccess(userId:string,datasetId:string):Promise<AccessEvaluation> }
export interface EntitlementService {
  resolveEntitlement(datasetId:string):Promise<AccessEntitlement>;
  evaluateRequestedUsers(datasetId:string,userIds:string[]):Promise<{userId:string;status:"ELIGIBLE"|"HAS_ACCESS"|"PENDING"}[]>;
}
export interface SyntheticDataService { generatePreview(columns:ColumnMetadata[],rowCount?:number):Promise<Record<string,unknown>[]> }
export interface ServiceNowService { createAccessRequest(request:AccessRequest):Promise<{requestNumber:string;status:string}>;getRequestStatus(ticketId:string):Promise<{requestNumber:string;status:string}> }
export interface ProvisioningService { provisionAccess(request:{requestId:string;userIds:string[];entitlementId:string}):Promise<{success:boolean;verified:boolean}>;revokeAccess(assignmentId:string):Promise<{success:boolean;verified:boolean}> }
export interface ReconciliationService { reconcileAccess(requestId:string):Promise<{status:"MATCH"|"MISMATCH";issues:string[];recommendedAction?:string}> }

export const accessRequestSchema = z.object({
  datasetId:z.string().min(1),
  requestedUserIds:z.array(z.string().min(1)).min(1),
  accessDuration:z.enum(["30_DAYS","90_DAYS","6_MONTHS","1_YEAR","PERMANENT"]),
  businessJustification:z.string().trim().min(30).max(250),
  permission:z.enum(["BROWSE","READ","WRITE","MANAGE"])
});
export type AccessRequest = z.infer<typeof accessRequestSchema>;

export class MockMetadataService implements DatabricksMetadataService {
  async searchAssets(query:string){const q=query.trim().toLowerCase().slice(0,120);return datasets.filter(d=>[d.friendlyName,d.product,d.domain,d.description,...d.tags,...d.columns.map(c=>c.name)].join(" ").toLowerCase().includes(q))}
  async getDataset(id:string){const d=datasets.find(x=>x.id===id);if(!d)throw new Error("Dataset not found");return d}
  async getColumns(id:string){return (await this.getDataset(id)).columns}
  async getLineage(id:string){const d=await this.getDataset(id);return {upstream:[`${d.catalog}.bronze.source`,`${d.catalog}.silver.cleaned`],downstream:[`${d.product} dashboard`]}}
}

export class MockAccessService implements AccessService {
  async evaluateAccess(_userId:string,datasetId:string):Promise<AccessEvaluation>{const d=datasets.find(x=>x.id===datasetId);if(!d||d.access!=="active")return {hasAccess:false,effectivePrivileges:[],accessSource:"NONE"};return {hasAccess:true,effectivePrivileges:["USE CATALOG","USE SCHEMA","SELECT"],accessSource:"GROUP",groups:d.group?[d.group]:[],restrictions:d.columns.some(c=>c.classification==="Restricted")?[{type:"COLUMN",description:"Sensitive identifiers tokenized"}]:[]}}
}

export class MockSyntheticDataService implements SyntheticDataService {
  async generatePreview(columns:ColumnMetadata[],rowCount=5){return Array.from({length:Math.min(10,Math.max(1,rowCount))},(_,i)=>Object.fromEntries(columns.map(c=>[c.name,syntheticValue(c,i+1)])))}
}
function syntheticValue(c:ColumnMetadata,n:number):unknown{const name=c.name.toLowerCase();if(name.includes("ssn"))return `XXX-XX-${String(1000+n)}`;if(name.includes("account"))return `TOKEN-ACC-${1000+n}`;if(name.includes("email"))return `demo.user${n}@example.com`;if(name.includes("customer"))return `CUST-${10000+n}`;if(name.includes("amount"))return 100+n*42.17;if(c.type.includes("DATE"))return `2026-08-${String(10+n).padStart(2,"0")}`;if(c.type.includes("INT"))return n*100;if(c.type.includes("DOUBLE")||c.type.includes("DECIMAL"))return Number((n*.17).toFixed(2));return `DEMO-${n}`}

export function getDatabricksTableUrl(dataset:Dataset){return `https://enterprise-${dataset.environment.toLowerCase()}.cloud.databricks.com/explore/data/${encodeURIComponent(dataset.catalog)}/${encodeURIComponent(dataset.schema)}/${encodeURIComponent(dataset.table)}`}
export function resolveEffectiveOwner(dataset:Dataset,productOwner?:string,domainOwner?:string){return dataset.owner||productOwner||domainOwner||"Enterprise Data Governance"}
