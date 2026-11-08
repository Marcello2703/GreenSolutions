import { ProductsPanel } from "../components/products/ProductsPanel";
import { PageHeader } from "../components/layout/PageHeader";

export function ProductsPage() {
  return (
    <div className="page-stack">
      <PageHeader title="Produtos" description="Produtos e preços-base usados nos orçamentos." />
      <ProductsPanel />
    </div>
  );
}
