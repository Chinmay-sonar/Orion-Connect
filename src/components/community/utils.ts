import { ReportCategory } from './types';

interface Authority {
  name: string;
  contact: string;
  whatsapp: string;
  email: string;
}

export const getAuthoritiesForCategory = (category: ReportCategory): Authority[] => {
  const common = [
    { name: "Commissioner's Office", contact: "0265-2433111", whatsapp: "9913166666", email: "commissioner@vmc.gov.in" },
  ];

  switch (category) {
    case 'infrastructure':
      return [
        { name: "VMC Road Department", contact: "0265-2433116", whatsapp: "9913166666", email: "road@vmc.gov.in" },
        { name: "Traffic Police Control", contact: "100", whatsapp: "9913166666", email: "traffic@vadodara.gov.in" },
        ...common
      ];
    case 'utility':
      return [
        { name: "Water Supply Department", contact: "0265-2433118", whatsapp: "9913166666", email: "water@vmc.gov.in" },
        { name: "MGVCL Electricity", contact: "1800-233-2670", whatsapp: "9913166666", email: "support@mgvcl.com" },
        ...common
      ];
    case 'sanitation':
      return [
        { name: "Solid Waste Management", contact: "0265-2433112", whatsapp: "9913166666", email: "health@vmc.gov.in" },
        { name: "Public Health Dept", contact: "0265-2433113", whatsapp: "9913166666", email: "health@vmc.gov.in" },
        ...common
      ];
    case 'fire':
      return [
        { name: "Vadodara Fire Brigade", contact: "101", whatsapp: "9913166666", email: "fire@vmc.gov.in" },
        { name: "Emergency Response", contact: "108", whatsapp: "9913166666", email: "ers@gujarat.gov.in" },
        ...common
      ];
    case 'medical':
      return [
        { name: "108 Ambulance Service", contact: "108", whatsapp: "9913166666", email: "ers@gujarat.gov.in" },
        { name: "SSG Hospital", contact: "0265-2424848", whatsapp: "9913166666", email: "ssg@vadodara.gov.in" },
        ...common
      ];
    default:
      return common;
  }
};
