import { COMPLIANCE_LANGUAGES } from "@/data/compliance-languages";
import { PRODUCT_TABS, type ProductTabField } from "@/lib/product-tabs";
import { PRODUCT_STATUS_LABELS } from "@/utils/product/product-lifecycle";

export type FieldType =
  | "text"
  | "select"
  | "nullable_select"
  | "boolean"
  | "number"
  | "count"
  | "date"
  | "list"
  | "person"
  | "tab";

export type Operator =
  | "equals"
  | "not_equals"
  | "contains"
  | "not_contains"
  | "starts_with"
  | "ends_with"
  | "in"
  | "not_in"
  | "exists"
  | "not_exists"
  | "contains_any"
  | "contains_all"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "on"
  | "before"
  | "after"
  | "on_or_before"
  | "on_or_after";

export interface QueryableField {
  key: string;
  label: string;
  type: FieldType;
  options?: { value: string; label: string }[];
  placeholder?: string;
  keywords?: string[];
}

export interface FilterFieldItem extends QueryableField {
  tab: string;
}

export interface FilterFieldGroup {
  id: string;
  label?: string;
  fields: FilterFieldItem[];
}

export interface FilterCategory {
  id: string;
  label: string;
  entityId: "product" | "department" | "project";
  entityLabel: string;
  isProductTab?: boolean;
  defaultTab: string;
  fieldGroups: FilterFieldGroup[];
}

export interface FilterEntityGroup {
  id: "product" | "department" | "project";
  label: string;
  categories: FilterCategory[];
}

const toOptions = (values: string[]) =>
  values.map((value) => ({ value, label: value }));

const STATUS_OPTIONS = Object.entries(PRODUCT_STATUS_LABELS).map(
  ([value, label]) => ({ value, label }),
);

const YES_NO_OPTIONS = [
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

const TAB_OPTIONS = PRODUCT_TABS.map(({ field, label }) => ({
  value: field,
  label,
}));

const LANGUAGE_NAME_OPTIONS = toOptions(
  COMPLIANCE_LANGUAGES.map(({ name }) => name),
);
const LANGUAGE_CODE_OPTIONS = toOptions(
  COMPLIANCE_LANGUAGES.map(({ code }) => code),
);

const itemCount = (label: string): QueryableField => ({
  key: "item_count",
  label: `Number of ${label}`,
  type: "count",
});

const withTab = (tab: string, fields: QueryableField[]): FilterFieldItem[] =>
  fields.map((field) => ({ ...field, tab }));

const graphicFields = (
  nameLabel: string,
  descriptionLabel: string,
  countLabel: string,
  extra: QueryableField[] = [],
): QueryableField[] => [
  { key: "text", label: nameLabel, type: "text" },
  { key: "description", label: descriptionLabel, type: "text" },
  { key: "label_presence", label: "Presence on Labels", type: "list" },
  ...extra,
  itemCount(countLabel),
];

const PRODUCT_TAB_FIELD_GROUPS: Record<ProductTabField, FilterFieldGroup[]> = {
  product_information: [
    {
      id: "product_information",
      label: "Product Information",
      fields: withTab("product_information", [
        { key: "market_geography", label: "Market/Geography", type: "text" },
        { key: "country_of_origin", label: "Country of Origin", type: "text" },
        {
          key: "commercial_clinical",
          label: "Commercial/Clinical",
          type: "nullable_select",
          options: toOptions(["Commercial", "Clinical"]),
        },
        {
          key: "manufacturing_location",
          label: "Manufacturing Location",
          type: "text",
        },
        {
          key: "oem_contract_manufacturer",
          label: "OEM/Contract Manufacturer",
          type: "text",
        },
        { key: "class_of_device", label: "Class of Device", type: "text" },
        { key: "basic_udi_di", label: "Basic UDI-DI", type: "text" },
      ]),
    },
    {
      id: "custom_fields",
      label: "Custom Fields",
      fields: withTab("custom_fields", [
        { key: "label", label: "Field Label", type: "text" },
        { key: "value", label: "Field Value", type: "text" },
        itemCount("Custom Fields"),
      ]),
    },
  ],
  compliance_information: [
    {
      id: "compliance_information",
      label: "Standards",
      fields: withTab("compliance_information", [
        { key: "standard", label: "Standard", type: "text" },
        {
          key: "standard_description",
          label: "Standard Description",
          type: "text",
        },
        itemCount("Standards"),
      ]),
    },
    {
      id: "languages_information",
      label: "Languages",
      fields: withTab("languages_information", [
        {
          key: "name",
          label: "Language",
          type: "nullable_select",
          options: LANGUAGE_NAME_OPTIONS,
        },
        {
          key: "code",
          label: "Language Code",
          type: "nullable_select",
          options: LANGUAGE_CODE_OPTIONS,
        },
        { key: "country", label: "Country", type: "text" },
        itemCount("Languages"),
      ]),
    },
  ],
  label_components: [
    {
      id: "label_components",
      fields: withTab("label_components", [
        { key: "component_type", label: "Component Type", type: "text" },
        { key: "component_number", label: "Component Number", type: "text" },
        { key: "component_description", label: "Description", type: "text" },
        { key: "label_type", label: "Label Type", type: "list" },
        { key: "dimensions", label: "Dimensions", type: "text" },
        { key: "print_direction", label: "Print Direction", type: "text" },
        { key: "has_image", label: "Has Image", type: "boolean" },
        itemCount("Label Components"),
      ]),
    },
  ],
  symbols_graphics: [
    {
      id: "symbols",
      label: "Symbols",
      fields: withTab(
        "symbols",
        graphicFields("Symbol Text", "Description", "Symbols", [
          {
            key: "text_present",
            label: "Symbol Text Present",
            type: "boolean",
          },
          {
            key: "standard_ref_number",
            label: "Standard Reference Number",
            type: "text",
          },
          {
            key: "is_standard",
            label: "From Standard Library",
            type: "boolean",
          },
        ]),
      ),
    },
    {
      id: "schematics",
      label: "Schematics",
      fields: withTab(
        "schematics",
        graphicFields("Schematic Name", "Description", "Schematics"),
      ),
    },
    {
      id: "barcodes",
      label: "Barcodes",
      fields: withTab(
        "barcodes",
        graphicFields("Barcode Type", "Barcode Data", "Barcodes", [
          { key: "count", label: "Count", type: "number" },
        ]),
      ),
    },
    {
      id: "other_components",
      label: "Other Components",
      fields: withTab(
        "other_components",
        graphicFields("Component Name", "Description", "Other Components"),
      ),
    },
  ],
  product_data: [
    {
      id: "product_data",
      fields: withTab("product_data", [
        { key: "tab_completed", label: "Tab Completed", type: "boolean" },
        { key: "has_data", label: "Has Specification Data", type: "boolean" },
        {
          key: "cell_text",
          label: "Specification Text",
          type: "text",
          placeholder: "Search cell or header text…",
        },
      ]),
    },
  ],
  operational_parameters: [
    {
      id: "operational_parameters",
      fields: withTab("operational_parameters", [
        { key: "tab_completed", label: "Tab Completed", type: "boolean" },
        { key: "has_data", label: "Has Operational Data", type: "boolean" },
        {
          key: "cell_text",
          label: "Operational Parameter Text",
          type: "text",
          placeholder: "Search cell or header text…",
        },
      ]),
    },
  ],
  label_tags: [
    {
      id: "label_tags",
      fields: withTab("label_tags", [
        { key: "name", label: "Label Name", type: "text" },
        { key: "description", label: "Description", type: "text" },
        { key: "type", label: "Label Type", type: "text" },
        { key: "legend_text", label: "Legend Text", type: "list" },
        { key: "has_tagged_image", label: "Has Tagged Image", type: "boolean" },
        itemCount("Label Tags"),
      ]),
    },
  ],
};

export const FILTER_ENTITY_GROUPS: FilterEntityGroup[] = [
  {
    id: "product",
    label: "Product",
    categories: [
      {
        id: "product-general",
        label: "General",
        entityId: "product",
        entityLabel: "Product",
        defaultTab: "root",
        fieldGroups: [
          {
            id: "product-general",
            fields: withTab("root", [
              { key: "product_name", label: "Product Name", type: "text" },
              {
                key: "product_description",
                label: "Product Description",
                type: "text",
              },
              {
                key: "product_plan_number",
                label: "Product Plan Number",
                type: "text",
                keywords: ["PPN"],
              },
              {
                key: "status",
                label: "Status",
                type: "select",
                options: STATUS_OPTIONS,
              },
              { key: "stage", label: "Stage", type: "text" },
              { key: "version", label: "Version", type: "number" },
              { key: "is_latest", label: "Latest Version", type: "boolean" },
              { key: "is_archived", label: "Archived", type: "boolean" },
            ]),
          },
        ],
      },
      {
        id: "product-dates",
        label: "Dates",
        entityId: "product",
        entityLabel: "Product",
        defaultTab: "dates",
        fieldGroups: [
          {
            id: "dates",
            fields: withTab("dates", [
              { key: "created_at", label: "Created", type: "date" },
              { key: "target_date", label: "Target Date", type: "date" },
              {
                key: "actual_completion_date",
                label: "Completion Date",
                type: "date",
              },
              { key: "released_at", label: "Released", type: "date" },
              { key: "obsoleted_at", label: "Obsoleted", type: "date" },
              { key: "archived_at", label: "Archived", type: "date" },
            ]),
          },
        ],
      },
      {
        id: "product-team",
        label: "Team & Workflow",
        entityId: "product",
        entityLabel: "Product",
        defaultTab: "team",
        fieldGroups: [
          {
            id: "team",
            fields: withTab("team", [
              {
                key: "owner",
                label: "Owner",
                type: "person",
                placeholder: "Name or email",
              },
              {
                key: "contributors",
                label: "Contributor",
                type: "person",
                placeholder: "Name or email",
              },
              {
                key: "contributor_count",
                label: "Number of Contributors",
                type: "count",
              },
              {
                key: "in_active_workflow",
                label: "In an Active Workflow",
                type: "boolean",
              },
              {
                key: "released_by_workflow",
                label: "Released Through a Workflow",
                type: "boolean",
              },
              {
                key: "legacy_release",
                label: "Legacy Release",
                type: "boolean",
              },
            ]),
          },
        ],
      },
      {
        id: "product-progress",
        label: "Progress",
        entityId: "product",
        entityLabel: "Product",
        defaultTab: "progress",
        fieldGroups: [
          {
            id: "progress",
            fields: withTab("progress", [
              {
                key: "completed_tab",
                label: "Completed Tab",
                type: "tab",
                options: TAB_OPTIONS,
              },
              { key: "complete_count", label: "Completed Tabs", type: "number" },
            ]),
          },
        ],
      },
      ...PRODUCT_TABS.map((tab): FilterCategory => ({
        id: `product-tab-${tab.slug}`,
        label: tab.label,
        entityId: "product",
        entityLabel: "Product",
        isProductTab: true,
        defaultTab: PRODUCT_TAB_FIELD_GROUPS[tab.field][0].fields[0].tab,
        fieldGroups: PRODUCT_TAB_FIELD_GROUPS[tab.field],
      })),
    ],
  },
  {
    id: "department",
    label: "Department",
    categories: [
      {
        id: "department",
        label: "Department",
        entityId: "department",
        entityLabel: "Department",
        defaultTab: "root",
        fieldGroups: [
          {
            id: "department",
            fields: withTab("root", [
              { key: "department_name", label: "Name", type: "text" },
              {
                key: "department_description",
                label: "Description",
                type: "text",
              },
              { key: "department_manager", label: "Manager", type: "text" },
              {
                key: "department_is_archived",
                label: "Archived",
                type: "boolean",
              },
            ]),
          },
        ],
      },
    ],
  },
  {
    id: "project",
    label: "Project",
    categories: [
      {
        id: "project",
        label: "Project",
        entityId: "project",
        entityLabel: "Project",
        defaultTab: "root",
        fieldGroups: [
          {
            id: "project",
            fields: withTab("root", [
              { key: "project_name", label: "Name", type: "text" },
              { key: "project_number", label: "Project Number", type: "text" },
              {
                key: "project_description",
                label: "Description",
                type: "text",
              },
              {
                key: "project_manager",
                label: "Project Manager",
                type: "text",
              },
              {
                key: "project_is_archived",
                label: "Archived",
                type: "boolean",
              },
            ]),
          },
        ],
      },
    ],
  },
];

const ALL_CATEGORIES: FilterCategory[] = FILTER_ENTITY_GROUPS.flatMap(
  (entity) => entity.categories,
);

const ALL_FILTER_FIELDS: FilterFieldItem[] = ALL_CATEGORIES.flatMap(
  (category) => category.fieldGroups.flatMap((group) => group.fields),
);

const TEXT_OPERATORS = [
  { value: "equals", label: "Equals" },
  { value: "not_equals", label: "Does not equal" },
  { value: "contains", label: "Contains" },
  { value: "not_contains", label: "Does not contain" },
  { value: "starts_with", label: "Starts with" },
  { value: "ends_with", label: "Ends with" },
  { value: "exists", label: "Has a value" },
  { value: "not_exists", label: "Is empty" },
] as const;

const SELECT_OPERATORS = [
  { value: "equals", label: "Is" },
  { value: "not_equals", label: "Is not" },
  { value: "in", label: "Is any of" },
  { value: "not_in", label: "Is none of" },
] as const;

const COMPARE_OPERATORS = [
  { value: "equals", label: "=" },
  { value: "not_equals", label: "≠" },
  { value: "gt", label: ">" },
  { value: "gte", label: "≥" },
  { value: "lt", label: "<" },
  { value: "lte", label: "≤" },
] as const;

export const FIELD_OPERATORS: Record<
  FieldType,
  readonly { value: Operator; label: string }[]
> = {
  text: TEXT_OPERATORS,
  person: TEXT_OPERATORS,
  select: SELECT_OPERATORS,
  nullable_select: [
    ...SELECT_OPERATORS,
    { value: "exists", label: "Has a value" },
    { value: "not_exists", label: "Is empty" },
  ],
  boolean: [{ value: "equals", label: "Is" }],
  tab: [
    { value: "equals", label: "Is complete" },
    { value: "not_equals", label: "Is not complete" },
  ],
  number: [
    ...COMPARE_OPERATORS,
    { value: "exists", label: "Has a value" },
    { value: "not_exists", label: "Is empty" },
  ],
  count: COMPARE_OPERATORS,
  date: [
    { value: "on", label: "On" },
    { value: "before", label: "Before" },
    { value: "after", label: "After" },
    { value: "on_or_before", label: "On or before" },
    { value: "on_or_after", label: "On or after" },
    { value: "exists", label: "Has a date" },
    { value: "not_exists", label: "Has no date" },
  ],
  list: [
    { value: "contains", label: "Contains" },
    { value: "not_contains", label: "Does not contain" },
    { value: "contains_any", label: "Includes any of" },
    { value: "contains_all", label: "Includes all of" },
    { value: "exists", label: "Has a value" },
    { value: "not_exists", label: "Is empty" },
  ],
};

export const NO_VALUE_OPERATORS: Operator[] = ["exists", "not_exists"];

export const ARRAY_FIELD_OPERATORS: Operator[] = [
  "contains_any",
  "contains_all",
  "in",
  "not_in",
];

export function getFilterCategory(
  categoryId: string,
): FilterCategory | undefined {
  return ALL_CATEGORIES.find((category) => category.id === categoryId);
}

export function getCategoryForCondition(
  tabKey: string,
  fieldKey: string,
): FilterCategory | undefined {
  if (!tabKey) return undefined;
  if (fieldKey) {
    const byField = ALL_CATEGORIES.find((category) =>
      category.fieldGroups.some((group) =>
        group.fields.some(
          (field) => field.tab === tabKey && field.key === fieldKey,
        ),
      ),
    );
    if (byField) return byField;
  }
  return ALL_CATEGORIES.find((category) =>
    category.fieldGroups.some((group) =>
      group.fields.some((field) => field.tab === tabKey),
    ),
  );
}

export function getQueryableField(
  tabKey: string,
  fieldKey: string,
): FilterFieldItem | undefined {
  return ALL_FILTER_FIELDS.find(
    (field) => field.tab === tabKey && field.key === fieldKey,
  );
}

export function getFieldOptions(field?: QueryableField) {
  return field?.type === "boolean" ? YES_NO_OPTIONS : field?.options;
}
