import React from "react";
import { FiLayers, FiFolder, FiPackage, FiGrid } from "react-icons/fi";
import KpiCard from "../Universal/KpiCard";

export default function CategoriesKpis({
  parentCategoriesCount = 0,
  subcategoriesCount = 0,
  productsCount = 0,
  sectionsCount = 0,
  loading = false,
}) {
  const kpiItems = [
    [
      "Parent Categories",
      parentCategoriesCount.toLocaleString("en-IN"),
      null,
      "Level 1 top-level groups",
      "trust",
      FiLayers,
    ],
    [
      "Subcategories",
      subcategoriesCount.toLocaleString("en-IN"),
      null,
      "Level 2 specialized branches",
      "green",
      FiFolder,
    ],
    [
      "Categorized Products",
      productsCount.toLocaleString("en-IN"),
      null,
      "Active SKUs organized",
      "orange",
      FiPackage,
    ],
    [
      "Catalog Sections",
      sectionsCount.toLocaleString("en-IN"),
      null,
      "Storefront navigation hubs",
      "purple",
      FiGrid,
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
