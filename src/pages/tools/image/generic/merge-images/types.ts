export type MergeDirection = 'horizontal' | 'vertical';

export type ImageSize = {
  width: number;
  height: number;
};

export type MergeLayoutOptions = {
  direction: MergeDirection;
  borderSize: number;
};

export type MergePlacement = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type MergeLayout = {
  width: number;
  height: number;
  placements: MergePlacement[];
};

export type MergeOptions = MergeLayoutOptions & {
  borderColor: string;
};

export type InitialValuesType = {
  direction: MergeDirection;
  borderSize: string;
  borderColor: string;
};
