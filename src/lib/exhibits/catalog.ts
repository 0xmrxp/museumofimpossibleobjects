// Exhibit catalogue shared by the museum shell and future exhibit routes.
export type ExhibitStatus = "open" | "comingSoon";

export interface ExhibitCatalogItem {
  id: string;
  number: string;
  title: string;
  principle: string;
  status: ExhibitStatus;
}

// The first collection stays deliberately small so each exhibit can be polished.
export const exhibitCatalog: ExhibitCatalogItem[] = [
  {
    id: "gravityReversalRoom",
    number: "001",
    title: "Gravity Reversal Room",
    principle: "Reference frames",
    status: "open",
  },
  {
    id: "penroseStaircase",
    number: "002",
    title: "Penrose Staircase",
    principle: "Perspective",
    status: "comingSoon",
  },
  {
    id: "amesScaleRoom",
    number: "003",
    title: "Ames Scale Room",
    principle: "Forced perspective",
    status: "comingSoon",
  },
  {
    id: "impossibleInterior",
    number: "004",
    title: "Impossible Interior",
    principle: "Scale and volume",
    status: "comingSoon",
  },
  {
    id: "rogueShadow",
    number: "005",
    title: "Rogue Shadow",
    principle: "Light and shadow",
    status: "comingSoon",
  },
  {
    id: "selfSupportingStructure",
    number: "006",
    title: "Self Supporting Structure",
    principle: "Load paths",
    status: "comingSoon",
  },
];
