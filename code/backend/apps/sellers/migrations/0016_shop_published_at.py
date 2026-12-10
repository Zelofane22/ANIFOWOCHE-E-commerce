from django.db import migrations, models
from django.db.models import F


def backfill_published_at(apps, schema_editor):
    shop_model = apps.get_model("sellers", "Shop")
    # Publication history was not tracked; published shops defaulted to public at creation.
    shop_model.objects.using(schema_editor.connection.alias).filter(
        is_published=True,
    ).update(published_at=F("created_at"))


class Migration(migrations.Migration):

    dependencies = [
        ("sellers", "0015_shop_image"),
    ]

    operations = [
        migrations.AddField(
            model_name="shop",
            name="published_at",
            field=models.DateTimeField(blank=True, editable=False, null=True),
        ),
        migrations.RunPython(backfill_published_at, migrations.RunPython.noop),
    ]
