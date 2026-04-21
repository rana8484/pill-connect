import { useState } from "react";
import { type PharmacyMedication } from "../../types/PharmacyMedication";

interface Props {
  pharmacyName: string;
  pharmacyEmail: string;
  pharmacyPhone: string;
  medications: PharmacyMedication[];
}

const AvailableMedicationsList = ({
  pharmacyName,
  pharmacyEmail,
  pharmacyPhone,
  medications,
}: Props) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mb-4 border rounded-lg shadow-sm bg-white p-4">
      <div
        className="cursor-pointer flex justify-between items-center"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <div>
          <h3 className="font-semibold text-lg">{pharmacyName}</h3>
          <p className="text-sm text-gray-600">{pharmacyEmail} | {pharmacyPhone}</p>
        </div>
        <span className="text-blue-500">{expanded ? "▲" : "▼"}</span>
      </div>

      {expanded && (
        <ul className="mt-2 pl-4">
          {medications.map((med) => (
            <li key={med.id} className="text-gray-700">
              {med.name} ({med.type}, {med.dose}) — Qty: {med.quantity} — Exp: {med.expiryDate}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AvailableMedicationsList;
