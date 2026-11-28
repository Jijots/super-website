import { Button, Field, Input, Panel, Textarea } from "./ui";
import { slugify } from "./images";
import PhotoPicker from "./PhotoPicker";

// Short enough that everything is editable in place; no separate edit screen.
export default function ServicesEditor({ doc, onChange, onStageFile }) {
  const services = doc.services;

  const update = (i, key, value) =>
    onChange({
      ...doc,
      services: services.map((s, idx) => (idx === i ? { ...s, [key]: value } : s)),
    });

  return (
    <div className="space-y-6">
    <Panel
      title={`Services (${services.length})`}
      action={
        <Button
          onClick={() =>
            onChange({ ...doc, services: [...services, { id: `service-${Date.now()}`, title: "", blurb: null }] })
          }
        >
          + Add service
        </Button>
      }
    >
      <p className="mb-5 text-xs text-ink/50">
        These headings appear in the middle of the Services page. Descriptions are optional.
      </p>

      <div className="space-y-6">
        {services.map((service, i) => (
          <div key={service.id} className="border-2 border-ink/10 p-4">
            <div className="flex items-start gap-3">
              <div className="flex-1 space-y-3">
                <Field label="Name">
                  <Input
                    value={service.title}
                    placeholder="Creative Development"
                    onChange={(e) => {
                      const title = e.target.value;
                      onChange({
                        ...doc,
                        services: services.map((s, idx) =>
                          idx === i ? { ...s, title, id: slugify(title) || s.id } : s,
                        ),
                      });
                    }}
                  />
                </Field>
                <Field label="Description" hint="A couple of sentences. Leave empty if you are not ready.">
                  <Textarea
                    rows={3}
                    value={service.blurb ?? ""}
                    onChange={(e) => update(i, "blurb", e.target.value.trim() ? e.target.value : null)}
                  />
                </Field>
              </div>
              <Button
                variant="danger"
                onClick={() => {
                  if (!confirm(`Remove "${service.title || "this service"}" from the Services page?`)) return;
                  onChange({ ...doc, services: services.filter((_, idx) => idx !== i) });
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
    <Panel title="Services photos">
      <p className="mb-4 text-xs text-ink/50">These photos float around the headings on desktop and swipe across the screen on mobile.</p>
      <PhotoPicker paths={doc.photos ?? []} folder="services" prefix="photo" onStageFile={onStageFile} onChange={(photos) => onChange({ ...doc, photos })} width={1400} by="width" aspect="aspect-square" label="Add Services photos" />
    </Panel>
    </div>
  );
}
