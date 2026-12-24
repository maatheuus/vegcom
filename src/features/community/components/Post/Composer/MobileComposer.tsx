import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/drawer";
import PostComposer from "./index";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MobilePostComposer({ open, onOpenChange }: Props) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground>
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
          <PostComposer className="rounded-xl border border-green-100 bg-green-50 shadow-none" />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
