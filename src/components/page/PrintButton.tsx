'use client';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

export function PrintButton({ label }: { label: string }) {
  return (
    <Button variant="outline" onClick={() => window.print()}>
      <Icon name="print" />
      {label}
    </Button>
  );
}
