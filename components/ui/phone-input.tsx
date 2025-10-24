"use client";

import * as React from "react";
import { CheckIcon, ChevronsUpDown } from "lucide-react";
import * as RPNInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type PhoneInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value"
> &
  Omit<RPNInput.Props<typeof RPNInput.default>, "onChange"> & {
    onChange?: (value: RPNInput.Value) => void;
    error?: boolean;
  };

const PhoneInput: React.ForwardRefExoticComponent<PhoneInputProps> =
  React.forwardRef<React.ElementRef<typeof RPNInput.default>, PhoneInputProps>(
    ({ className, onChange, error, ...props }, ref) => {
      return (
        <RPNInput.default
          ref={ref}
          className={cn("flex w-full", className)}
          flagComponent={FlagComponent}
          countrySelectComponent={CountrySelect}
          inputComponent={InputComponent}
          onChange={(value) => value && onChange?.(value)}
          error={error}
          {...props}
        />
      );
    }
  );
PhoneInput.displayName = "PhoneInput";

const InputComponent = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { error?: boolean }>(
  ({ className, error, ...props }, ref) => (
    <Input
      className={cn(
        "h-12 w-full rounded-l-none bg-dark-bg border-golden focus:border-golden focus:outline-none focus-visible:ring-2 focus-visible:ring-golden/50",
        error && "border-red-500 focus-visible:ring-red-500/50",
        className
      )}
      {...props}
      ref={ref}
    />
  )
);
InputComponent.displayName = "InputComponent";

type CountrySelectOption = { label: string; value: RPNInput.Country };

type CountrySelectProps = {
  disabled?: boolean;
  value: RPNInput.Country;
  onChange: (value: RPNInput.Country) => void;
  options: CountrySelectOption[];
  error?: boolean;
};

const CountrySelect = ({
  disabled,
  value,
  onChange,
  options,
  error,
}: CountrySelectProps) => {
  const [open, setOpen] = React.useState(false);

  const handleSelect = React.useCallback(
    (country: RPNInput.Country) => {
      onChange(country);
      setOpen(false);
    },
    [onChange]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant={"outline"}
          className={cn(
            "h-12 flex gap-1 rounded-r-none border-r-0 bg-dark-bg px-3 border-golden hover:bg-dark-surface focus:border-golden focus:outline-none focus-visible:ring-2 focus-visible:ring-golden/50",
            error && "border-red-500 focus-visible:ring-red-500/50"
          )}
          disabled={disabled}
        >
          <FlagComponent country={value} countryName={value} />
          <ChevronsUpDown
            className={cn(
              "-mr-2 h-4 w-4 opacity-50",
              disabled ? "hidden" : "opacity-100"
            )}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[300px] p-0 bg-dark-surface border-golden"
        side="top"
        align="start"
      >
        <Command className="bg-dark-surface">
          <CommandInput
            placeholder="Search country..."
            className="text-foreground"
          />
          <CommandList>
            <ScrollArea className="h-72">
              <CommandEmpty className="text-muted-foreground">No country found.</CommandEmpty>
              <CommandGroup>
                {options
                  .filter((x) => x.value)
                  .map((option) => (
                    <CommandItem
                      className="gap-2 text-foreground hover:bg-golden/10 aria-selected:bg-golden/20 cursor-pointer"
                      key={option.value}
                      onSelect={() => handleSelect(option.value)}
                      value={option.value}
                    >
                      <FlagComponent
                        country={option.value}
                        countryName={option.label}
                      />
                      <span className="flex-1 text-sm">{option.label}</span>
                      {option.value && (
                        <span className="text-sm text-muted-foreground">
                          {`+${RPNInput.getCountryCallingCode(option.value)}`}
                        </span>
                      )}
                      <CheckIcon
                        className={cn(
                          "ml-auto h-4 w-4 text-golden",
                          option.value === value ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
              </CommandGroup>
            </ScrollArea>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

const FlagComponent = ({ country, countryName }: RPNInput.FlagProps) => {
  const Flag = flags[country];

  return (
    <span className="flex h-4 w-6 overflow-hidden rounded-sm bg-foreground/20">
      {Flag && <Flag title={countryName} />}
    </span>
  );
};
FlagComponent.displayName = "FlagComponent";

export { PhoneInput };

// Main component for integration
interface PhoneInputWithCountryProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
}

export function PhoneInputWithCountry({
  value,
  onChange,
  placeholder = "Phone Number *",
  disabled = false,
  error = false,
}: PhoneInputWithCountryProps) {
  const [defaultCountry, setDefaultCountry] = React.useState<RPNInput.Country>("BH");

  React.useEffect(() => {
    // Detect country from IP
    const detectCountry = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/");
        const data = await response.json();
        if (data.country_code) {
          setDefaultCountry(data.country_code as RPNInput.Country);
        }
      } catch (error) {
        console.error("Failed to detect country:", error);
        // Keep default country (BH - Bahrain)
      }
    };

    detectCountry();
  }, []);

  return (
    <PhoneInput
      defaultCountry={defaultCountry}
      value={value}
      onChange={(phone) => onChange(phone || "")}
      disabled={disabled}
      placeholder={placeholder}
      error={error}
      international
    />
  );
}
