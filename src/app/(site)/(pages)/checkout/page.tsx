import { redirect } from "next/navigation";

const CheckoutPage = () => {
  redirect("/cart");
};

export default CheckoutPage;
