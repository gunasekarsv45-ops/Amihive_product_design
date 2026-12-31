import React from "react";
import IntegrationDetailsDrawer from "../Universal/IntegrationDetailsDrawer";
import {
  categoryClass,
  IntegrationBrandIcon,
  IntegrationTableStatus,
} from "./IntegrationsShared";

export default function IntegrationDetails(props) {
  return (
    <IntegrationDetailsDrawer
      {...props}
      BrandIconComponent={IntegrationBrandIcon}
      categoryClassFn={categoryClass}
      StatusComponent={IntegrationTableStatus}
    />
  );
}
