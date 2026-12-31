import React from "react";
import { FiFolder, FiCheckCircle, FiLayers, FiPackage } from "react-icons/fi";
import KpiCard from "../Universal/KpiCard";

export default function SubCategoriesKpis({
  totalSubcategories = 0,
  activeSubcategories = 0,
  parentCategoriesCount = 0,
  totalProducts = 0,
  loading = false,
}) {
  const kpiItems = [
    [
      "Total Subcategories",
      totalSubcategories.toLocaleString("en-IN"),
      null,
      "Level 2 child taxonomy nodes",
      "trust",
      FiFolder,
    ],
    [
      "Active Subcategories",
      activeSubcategories.toLocaleString("en-IN"),
      null,
      "Live on storefront navigation",
      "green",
      FiCheckCircle,
    ],
    [
      "Parent Categories",
      parentCategoriesCount.toLocaleString("en-IN"),
      null,
      "Level 1 parent category groups",
      "purple",
      FiLayers,
    ],
    [
      "Assigned Products",
      totalProducts.toLocaleString("en-IN"),
      null,
      "Timepiece SKUs organized",
      "orange",
      FiPackage,
    ],
  ];

  return (
    <section className="grid grid-cols-4 gap-3.5 mb-5 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-2 max-[640px]:gap-2.5">
      {kpiItems.map((item) => (
        <KpiCard key={item[0]} item={item} loading={loading} />
      ))}
    </section>
  );
}
