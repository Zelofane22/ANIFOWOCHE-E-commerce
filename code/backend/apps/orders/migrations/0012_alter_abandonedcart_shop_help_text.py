import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0011_order_status_timestamps'),
        ('sellers', '0014_sellersubscription_is_upgrade'),
    ]

    operations = [
        migrations.AlterField(
            model_name='abandonedcart',
            name='shop',
            field=models.ForeignKey(blank=True, help_text='Boutique concernée (isole les paniers vendeur par boutique).', null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='abandoned_carts', to='sellers.shop'),
        ),
    ]
