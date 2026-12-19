"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@uprevit/ui/components/ui/tabs";
import SymbolsGraphicsPageBarcodesTable from "@/features/workspace/products/product/graphics-other-components/SymbolsGraphicsPageBarcodesTable";
import SymbolsGraphicsPageSchematicsTable from "@/features/workspace/products/product/graphics-other-components/SymbolsGraphicsPageSchematicsTable";
import SymbolsGraphicsPageSymbolsTable from "@/features/workspace/products/product/graphics-other-components/SymbolsGraphicsPageSymbolsTable";
import SymbolsGraphicsPageOtherComponentsTable from "./SymbolsGraphicsPageOtherComponentsTable";
import AddSymbolsDialog from "./AddSymbolsDialog";
import AddSchematicsDialog from "./AddSchematicsDialog";
import AddBarcodesDialog from "./AddBarcodesDialog";
import AddOtherCompsDialog from "./AddOtherCompsDialog";
import {
  PRODUCT_TABS_LIST_CLASS,
  ProductTabLabel,
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductPageHeader,
} from "../ProductTabPrimitives";
import { useState } from "react";

export const SYMBOLS_GRAPHICS_HEADER = {
  title: "Symbols & Graphics",
  description:
    "ISO 15223-1 regulatory symbols, schematics, barcodes, and graphic assets mapped to labels.",
};

interface SymbolData {
  id: string;
  componentName: string;
  componentImage: string;
  key?: string;
  symbolsTextPresent: string[];
  textPresent: boolean;
  standard_symbol_id?: string;
  standard_ref_number?: string;
}

interface GraphicData {
  id: string;
  componentName: string;
  componentDescription: string;
  componentImage: string;
  key?: string;
  presentOnLabels: string[];
}

interface SchematicsSymbolsTabsProps {
  schematicsData: GraphicData[];
  barcodesData: (GraphicData & { count?: number })[];
  otherComponentsData: GraphicData[];
  symbolsData: SymbolData[];
  productId: string;
  isContentLocked?: boolean;
  isRedlineView?: boolean;
}

export default function SchematicsSymbolsTabs({
  schematicsData,
  barcodesData,
  otherComponentsData,
  symbolsData,
  productId,
  isContentLocked = false,
  isRedlineView = false,
}: SchematicsSymbolsTabsProps) {
  const [activeTab, setActiveTab] = useState("symbols");
  const tableProps = { productId, isContentLocked, isRedlineView };

  const tabs = [
    {
      value: "symbols",
      label: "Symbols",
      add: (
        <AddSymbolsDialog
          productId={productId}
          isContentLocked={isContentLocked}
          existingSymbols={symbolsData}
        />
      ),
      content: <SymbolsGraphicsPageSymbolsTable data={symbolsData} {...tableProps} />,
    },
    {
      value: "schematics",
      label: "Schematics",
      add: <AddSchematicsDialog productId={productId} isContentLocked={isContentLocked} />,
      content: <SymbolsGraphicsPageSchematicsTable data={schematicsData} {...tableProps} />,
    },
    {
      value: "barcodes",
      label: "Barcodes",
      add: <AddBarcodesDialog productId={productId} isContentLocked={isContentLocked} />,
      content: <SymbolsGraphicsPageBarcodesTable data={barcodesData} {...tableProps} />,
    },
    {
      value: "other-components",
      label: "Other Components",
      add: <AddOtherCompsDialog productId={productId} isContentLocked={isContentLocked} />,
      content: (
        <SymbolsGraphicsPageOtherComponentsTable data={otherComponentsData} {...tableProps} />
      ),
    },
  ];

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col gap-0">
      <ProductPageHeader
        {...SYMBOLS_GRAPHICS_HEADER}
        actions={tabs.find((tab) => tab.value === activeTab)?.add}
        className="border-b-0 pb-4"
      />
      <TabsList variant="line" className={PRODUCT_TABS_LIST_CLASS}>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className={PRODUCT_TABS_TRIGGER_CLASS}>
            <ProductTabLabel>{tab.label}</ProductTabLabel>
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="mt-0 px-5 pt-4 pb-6">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
