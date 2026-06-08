export type SourceStatus =
  | "active"
  | "disabled"
  | "error"
  | "rate_limited"
  | "requires_config"
  | "syncing";

export type ValidationResult = {
  valid: boolean;
  errors?: string[];
};

export type FetchParams = {
  sourceId: string;
  config: Record<string, unknown>;
  cursor?: string | null;
  since?: Date | null;
  limit: number;
};

export type RawSourceItem = {
  externalId: string;
  sourceKey: string;
  sourceUrl: string;
  title: string;
  rawText: string;
  summary?: string;
  author?: string;
  publishedAt?: Date;
  fetchedAt: Date;
  metadata: Record<string, unknown>;
};

export type FetchResult = {
  items: RawSourceItem[];
  nextCursor?: string | null;
  hasMore: boolean;
  rateLimit?: {
    remaining?: number;
    resetAt?: Date;
  };
};

export interface SourceAdapter {
  sourceKey: string;
  displayName: string;
  supportsIncrementalSync: boolean;
  validateConfig(config: Record<string, unknown>): Promise<ValidationResult>;
  fetchItems(params: FetchParams): Promise<FetchResult>;
}
