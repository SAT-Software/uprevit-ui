import { EuEifuEudamedCover } from "./EuEifuEudamedCover";
import { EuRepReplacesEcRepCover } from "./EuRepReplacesEcRepCover";
import { FdaQmsrLabelingCover } from "./FdaQmsrLabelingCover";
import { LabelComparisonCover } from "./LabelComparisonCover";
import { WhatIsUprevitCover } from "./WhatIsUprevitCover";

export const blogCovers: Record<string, React.ComponentType> = {
  "eu-eifu-eudamed-urls": EuEifuEudamedCover,
  "eu-rep-replaces-ec-rep": EuRepReplacesEcRepCover,
  "fda-qmsr-labeling": FdaQmsrLabelingCover,
  "label-comparison": LabelComparisonCover,
  "what-is-uprevit": WhatIsUprevitCover,
};
