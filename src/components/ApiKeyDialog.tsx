import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface ApiKeyDialogProps {
  open: boolean;
  onSave: (tatumKey: string, geminiKey: string) => void;
}

export const ApiKeyDialog = ({ open, onSave }: ApiKeyDialogProps) => {
  const [tatumKey, setTatumKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");

  const handleSave = () => {
    if (tatumKey && geminiKey) {
      onSave(tatumKey, geminiKey);
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>API Keys Required</DialogTitle>
          <DialogDescription>
            Please enter your API keys for Tatum and Google Gemini to continue.
            Your keys are stored only in your browser.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="tatum-key" className="text-right">
              Tatum Key
            </Label>
            <Input
              id="tatum-key"
              value={tatumKey}
              onChange={(e) => setTatumKey(e.target.value)}
              className="col-span-3"
              type="password"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="gemini-key" className="text-right">
              Gemini Key
            </Label>
            <Input
              id="gemini-key"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="col-span-3"
              type="password"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={!tatumKey || !geminiKey}>
            Save Keys
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};