export const DELIVERY_AREAS = {
  dhaka: { label: "Inside Dhaka", fee: 70 },
  outside: { label: "Outside Dhaka", fee: 130 },
} as const;

export type DeliveryArea = keyof typeof DELIVERY_AREAS;

export const shippingFee = (area: DeliveryArea): number => DELIVERY_AREAS[area].fee;
