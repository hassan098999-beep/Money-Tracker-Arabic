import * as Icons from 'lucide-react';

export const IconRenderer = ({ name, className = "" }: { name: string, className?: string }) => {
  const IconComponent = (Icons as any)[name];
  if (!IconComponent) return <Icons.HelpCircle className={className} />;
  return <IconComponent className={className} />;
};
