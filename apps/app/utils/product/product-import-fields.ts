import { COUNTRIES } from "@/data/countries";
import { DEVICE_CLASS_OPTIONS } from "@/data/device-classes";
import { GEO_MARKETS } from "@/data/geo-markets";
import type { ImportedProduct, ImportIssue } from "@/types/product-import";

const key = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

export const IMPORT_COUNTRY_OPTIONS = COUNTRIES.map((item) => item.name);
export const IMPORT_MARKET_OPTIONS = GEO_MARKETS.map((item) => item.regionAcronym);
export const IMPORT_DEVICE_CLASS_OPTIONS = DEVICE_CLASS_OPTIONS.map((item) => item.value);

const COUNTRY_NAMES = new Map(IMPORT_COUNTRY_OPTIONS.map((name) => [key(name), name]));
const MARKETS = new Set(IMPORT_MARKET_OPTIONS.map(key));
const DEVICE_CLASSES = new Set(IMPORT_DEVICE_CLASS_OPTIONS.map(key));

export function validateProductFields(product: ImportedProduct): ImportIssue[] {
  const issues: ImportIssue[] = [];
  const error = (field: string, message: string) => issues.push({ level: "error", message, field });
  const warning = (field: string, message: string) => issues.push({ level: "warning", message, field });
  const info = product.product_information;

  if (!product.product_plan_number) error("product_plan_number", "Product Plan Number is missing.");
  else if (product.product_plan_number.length > 100) error("product_plan_number", "Product Plan Number is longer than 100 characters.");
  if (!product.product_name) error("product_name", "Product Name is missing.");
  if (!product.product_description) error("product_description", "Product Description is missing.");
  if (info.country_of_origin) {
    const country = COUNTRY_NAMES.get(key(info.country_of_origin));
    if (country) info.country_of_origin = country;
    else error("country_of_origin", `Country of Origin "${info.country_of_origin}" isn't in the Uprevit country list.`);
  }
  if (info.commercial_clinical) {
    const value = key(info.commercial_clinical);
    if (value === "commercial" || value === "clinical") {
      info.commercial_clinical = value === "commercial" ? "Commercial" : "Clinical";
    } else {
      error("commercial_clinical", `Commercial / Clinical must be Commercial or Clinical, not "${info.commercial_clinical}".`);
    }
  }
  if (info.market_geography && !MARKETS.has(key(info.market_geography))) {
    warning("market_geography", `Market "${info.market_geography}" isn't in the Uprevit list. It will be saved as a custom value.`);
  }
  if (info.class_of_device && !DEVICE_CLASSES.has(key(info.class_of_device))) {
    warning("class_of_device", `Class of Device "${info.class_of_device}" isn't in the Uprevit list. It will be saved as a custom value.`);
  }
  return issues;
}

export function revalidateProduct(product: ImportedProduct, previous: ImportedProduct): ImportedProduct {
  const next = { ...product, product_information: { ...product.product_information } };
  const kept = previous.issues.filter(
    (issue) => !issue.field || (issue.field === "target_date" && next.target_date === previous.target_date),
  );
  return { ...next, issues: [...kept, ...validateProductFields(next)] };
}
