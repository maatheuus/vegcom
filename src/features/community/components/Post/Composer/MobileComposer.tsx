import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/drawer";
import { useState } from "react";
import PostComposer from "./index";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MobilePostComposer({ open, onOpenChange }: Props) {
  const [isPublishing, setIsPublishing] = useState(false);

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      dismissible={!isPublishing}
      shouldScaleBackground
    >
      <DrawerContent className="bg-green-50">
        <DrawerDescription className="sr-only">
          Use este formulário para criar uma nova publicação na comunidade
        </DrawerDescription>
        <DrawerHeader className="pb-0 text-left">
          <DrawerTitle className="font-lora font-medium text-green-500">
            Criar nova publicação
          </DrawerTitle>
        </DrawerHeader>
        <div className="p-4 pb-8">
          <PostComposer
            onPendingChange={setIsPublishing}
            className="rounded-xl border border-green-100 bg-green-50 shadow-none"
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
