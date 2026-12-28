"use client";

import { ConfirmButton } from "@/components/confirm-button";
import { deleteApplication } from "../actions";

type Props = { id: string; company: string; position: string };

export function DeleteButton({ id, company, position }: Props) {
  return (
    <ConfirmButton
      button="Delete"
      title={`Delete ${company}?`}
      confirm="Delete application"
      action={async () => deleteApplication(id)}
    >
      Your application for {position} will be deleted for good, with its notes and status history.
      You cannot undo this.
    </ConfirmButton>
  );
}
