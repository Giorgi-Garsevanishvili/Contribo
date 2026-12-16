export type LicenseDataType = {
  title: string;
  items: {
    name: string;
    description: string;
    href?: string;
    linkLabel?: string;
  }[];
  note?: string;
}[];
