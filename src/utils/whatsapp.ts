import { formatPrice, getEffectivePrice } from "@/utils/price";

type WhatsAppCartItem = {
  price: number;
  title: string;
  discountedPrice: number;
  quantity: number;
};

const WHATSAPP_ORDER_NUMBER = "96171255749";

export const getWhatsAppOrderUrl = (
  items: WhatsAppCartItem[],
  totalPrice: number
) => {
  const itemLines = items
    .map((item, index) => {
      const unitPrice = getEffectivePrice(item);
      const subtotal = unitPrice * item.quantity;

      return [
        `${index + 1}. ${item.title}`,
        `Quantity: ${item.quantity}`,
        `Unit price: $${formatPrice(unitPrice)}`,
        `Subtotal: $${formatPrice(subtotal)}`,
      ].join("\n");
    })
    .join("\n\n");

  const message = [
    "Hello, I would like to order these items:",
    "",
    itemLines,
    "",
    `Total: $${formatPrice(totalPrice)}`,
  ].join("\n");

  return `https://wa.me/${WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(
    message
  )}`;
};
