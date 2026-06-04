import { Suspense } from "react";
import { OrderSuccess } from "../../../components/order-success";

export default function SuccessPage() {
  return (
    <Suspense fallback={<section className="page-shell"><p>Loading order...</p></section>}>
      <OrderSuccess />
    </Suspense>
  );
}
