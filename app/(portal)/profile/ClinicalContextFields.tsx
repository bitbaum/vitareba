import styles from "../portal.module.css";
import profileStyles from "./profile.module.css";
import authStyles from "../../forms.module.css";
import { PATIENT_NOTE_MAX_LENGTH } from "@/lib/config/portal";
import { COMPANY } from "@/lib/config/company";
import type { ProfileData, ValueSetter } from "./profile-types";
import { TextBox } from "@/components/shared/TextBox";

export function ClinicalContextFields({
  form,
  setValue,
}: {
  form: ProfileData;
  setValue: ValueSetter;
}) {
  return (
    <div className={styles.card}>
      <p className={styles.cardTitle}>Clinical context</p>
      <div className={profileStyles.fieldStack}>
        <div className={authStyles.field}>
          <label className={authStyles.label} htmlFor="concern">
            Main concern
          </label>
          <TextBox
            id="concern"
            value={form.mainConcern}
            onValueChange={setValue("mainConcern")}
            maxLength={PATIENT_NOTE_MAX_LENGTH}
            placeholder={`What brings you to ${COMPANY.shortName}?`}
          />
        </div>
        <div className={authStyles.field}>
          <label className={authStyles.label} htmlFor="goals">
            Goals
          </label>
          <TextBox
            id="goals"
            value={form.goals}
            onValueChange={setValue("goals")}
            maxLength={PATIENT_NOTE_MAX_LENGTH}
            placeholder="What would success look like in 6 months?"
          />
        </div>
        <div className={authStyles.field}>
          <label className={authStyles.label} htmlFor="diagnosis">
            Diagnosis history
          </label>
          <TextBox
            id="diagnosis"
            value={form.diagnosisHistory}
            onValueChange={setValue("diagnosisHistory")}
            maxLength={PATIENT_NOTE_MAX_LENGTH}
            placeholder="Any prior diagnoses (ADHD, anxiety, depression, etc.)"
          />
        </div>
        <div className={authStyles.field}>
          <label className={authStyles.label} htmlFor="meds">
            Current medications
          </label>
          <TextBox
            id="meds"
            value={form.currentMedications}
            onValueChange={setValue("currentMedications")}
            maxLength={PATIENT_NOTE_MAX_LENGTH}
            placeholder="Name, dose, frequency — or 'none'"
          />
        </div>
        <div className={authStyles.field}>
          <label className={authStyles.label} htmlFor="supps">
            Current supplements
          </label>
          <TextBox
            id="supps"
            value={form.currentSupplements}
            onValueChange={setValue("currentSupplements")}
            maxLength={PATIENT_NOTE_MAX_LENGTH}
            placeholder="Omega-3, magnesium, creatine…"
          />
        </div>
      </div>
    </div>
  );
}
