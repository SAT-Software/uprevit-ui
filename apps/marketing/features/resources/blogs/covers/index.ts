import { EuEifuEudamedCover } from "./EuEifuEudamedCover";
import { FdaQmsrLabelingCover } from "./FdaQmsrLabelingCover";
import { WhatIsUprevitCover } from "./WhatIsUprevitCover";

export const blogCovers: Record<string, React.ComponentType> = {
  "eu-eifu-eudamed-urls": EuEifuEudamedCover,
  "fda-qmsr-labeling": FdaQmsrLabelingCover,
  "what-is-uprevit": WhatIsUprevitCover,
};
