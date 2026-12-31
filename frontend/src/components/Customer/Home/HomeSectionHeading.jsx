import React from "react";

export default function HomeSectionHeading({
  kicker,
  kickerIcon: KickerIcon,
  kickerClass = "text-[#123B3A]",
  title,
  rightElement,
  className = "mb-6",
}) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${className}`}>
      <div>
        {kicker && (
          <div className="flex items-center gap-2 mb-1">
            {KickerIcon && <KickerIcon className={`text-base ${kickerClass}`} />}
            <span className={`font-label-caps text-label-caps uppercase tracking-widest font-bold ${kickerClass}`}>
              {kicker}
            </span>
          </div>
        )}
        {title && (
          <h2 className="font-headline-md text-headline-md sm:text-3xl font-extrabold text-[#171B1B]">
            {title}
          </h2>
        )}
      </div>
      {rightElement && <div>{rightElement}</div>}
    </div>
  );
}
